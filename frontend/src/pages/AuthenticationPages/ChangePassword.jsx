import { useState } from 'react';
import { Form, Input, Button, message, Card, Alert } from 'antd';
import { LockOutlined, CheckCircleOutlined } from '@ant-design/icons';
import { useNavigate, useLocation } from 'react-router-dom';
import apiClient from '../../services/secureApiClient';
import './ChangePassword.css';

const ChangePassword = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const isForced = location.state?.isForced || false;
  const tempToken = localStorage.getItem('tempToken');

  const onFinish = async (values) => {
    if (values.newPassword !== values.confirmPassword) {
      message.error('Mật khẩu xác nhận không khớp');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        newPassword: values.newPassword
      };

      // Only include current password if not forced change
      if (!isForced) {
        payload.currentPassword = values.currentPassword;
      }

      // If forced, use temp token in header
      const config = isForced && tempToken ? {
        headers: {
          'Authorization': `Bearer ${tempToken}`
        }
      } : {};

      const response = await apiClient.post('/auth/change-password', payload, config);
      
      message.success('Đổi mật khẩu thành công!');
      
      // Clear temp token
      localStorage.removeItem('tempToken');
      
      // Store user info
      if (response.data.user) {
        localStorage.setItem('user', JSON.stringify(response.data.user));
      }

      // Redirect based on role
      setTimeout(() => {
        const user = response.data.user || JSON.parse(localStorage.getItem('user') || '{}');
        
        switch (user.role) {
          case 'super_admin':
            navigate('/super-admin');
            break;
          case 'department_admin':
            navigate('/department-admin');
            break;
          case 'lecturer':
            navigate('/lecturer-dashboard');
            break;
          case 'student':
            navigate('/student-dashboard');
            break;
          default:
            navigate('/');
        }
      }, 1000);

    } catch (error) {
      message.error(error.response?.data?.message || 'Đổi mật khẩu thất bại');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="change-password-container">
      <Card className="change-password-card" style={{ maxWidth: 500, margin: '50px auto' }}>
        <div className="change-password-header" style={{ textAlign: 'center', marginBottom: 24 }}>
          <LockOutlined style={{ fontSize: 48, color: '#1890ff', marginBottom: 16 }} />
          <h2>Đổi mật khẩu</h2>
          {isForced && (
            <Alert
              message="Yêu cầu đổi mật khẩu"
              description="Vì lý do bảo mật, bạn cần đổi mật khẩu trước khi tiếp tục sử dụng hệ thống."
              type="warning"
              showIcon
              style={{ marginBottom: 24 }}
            />
          )}
        </div>

        <Form
          name="change-password"
          onFinish={onFinish}
          layout="vertical"
          size="large"
        >
          {!isForced && (
            <Form.Item
              label="Mật khẩu hiện tại"
              name="currentPassword"
              rules={[
                { required: true, message: 'Vui lòng nhập mật khẩu hiện tại' }
              ]}
            >
              <Input.Password
                prefix={<LockOutlined />}
                placeholder="Nhập mật khẩu hiện tại"
              />
            </Form.Item>
          )}

          <Form.Item
            label="Mật khẩu mới"
            name="newPassword"
            rules={[
              { required: true, message: 'Vui lòng nhập mật khẩu mới' },
              { min: 8, message: 'Mật khẩu phải có ít nhất 8 ký tự' },
              {
                pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
                message: 'Mật khẩu phải chứa chữ hoa, chữ thường, chữ số và ký tự đặc biệt'
              }
            ]}
            hasFeedback
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="Nhập mật khẩu mới"
            />
          </Form.Item>

          <Form.Item
            label="Xác nhận mật khẩu mới"
            name="confirmPassword"
            dependencies={['newPassword']}
            hasFeedback
            rules={[
              { required: true, message: 'Vui lòng xác nhận lại mật khẩu' },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('newPassword') === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error('Mật khẩu xác nhận không khớp'));
                },
              }),
            ]}
          >
            <Input.Password
              prefix={<CheckCircleOutlined />}
              placeholder="Nhập lại mật khẩu mới"
            />
          </Form.Item>

          <Form.Item>
            <Button 
              type="primary" 
              htmlType="submit" 
              block 
              loading={loading}
            >
              Đổi mật khẩu
            </Button>
          </Form.Item>
        </Form>

        <div className="password-requirements" style={{ 
          marginTop: 24, 
          padding: 16, 
          background: '#f5f5f5', 
          borderRadius: 8 
        }}>
          <p><strong>Yêu cầu mật khẩu:</strong></p>
          <ul style={{ paddingLeft: 20, marginBottom: 0 }}>
            <li>Tối thiểu 8 ký tự</li>
            <li>Có ít nhất 1 chữ hoa (A-Z)</li>
            <li>Có ít nhất 1 chữ thường (a-z)</li>
            <li>Có ít nhất 1 chữ số (0-9)</li>
            <li>Có ít nhất 1 ký tự đặc biệt (@$!%*?&)</li>
          </ul>
        </div>
      </Card>
    </div>
  );
};

export default ChangePassword;
