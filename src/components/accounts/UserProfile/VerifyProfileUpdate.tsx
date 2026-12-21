import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Container,
  Alert,
  Typography,
} from '@mui/material';
import { useAuth } from '../../../contexts/AuthContext';
import { readAndStripQueryToken } from '../../../utils/urlToken';

const apiUrl = process.env.REACT_APP_API_URL;

type VerifyStatus = 'pending' | 'success' | 'error' | 'invalid';

const VerifyProfileUpdate: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [status, setStatus] = useState<VerifyStatus>('pending');
  const [successMessage, setSuccessMessage] = useState('プロフィール変更を確認しました。再度ログインしてください。');

  useEffect(() => {
    const token = readAndStripQueryToken(location.search);

    if (!token) {
      setStatus('invalid');
      return;
    }

    const verifyProfileUpdate = async () => {
      try {
        const response = await axios.post(`${apiUrl}/users/verify-profile`, { token });
        const body = typeof response.data === 'string' ? response.data : '';
        if (body.includes('管理者の承認')) {
          setSuccessMessage('メール認証が完了しました。管理者の承認後に所属が更新されます。再度ログインしてください。');
        } else {
          setSuccessMessage('プロフィール変更を確認しました。再度ログインしてください。');
        }
        setStatus('success');
      } catch {
        setStatus('error');
      }
    };

    verifyProfileUpdate();
  }, [location.search]);

  const handleMainAction = async () => {
    await logout();
    navigate('/login?reason=session');
  };

  return (
    <Container maxWidth="sm" sx={{ mt: 8 }}>
      <Card elevation={6} sx={{ borderRadius: 2, overflow: 'hidden' }}>
        <CardContent sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="h4" gutterBottom>
            プロフィール変更の認証
          </Typography>

          {status === 'pending' && (
            <Box sx={{ mt: 2, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <CircularProgress />
              <Typography variant="body1" sx={{ mt: 2 }}>
                認証を処理しています...
              </Typography>
            </Box>
          )}

          {status === 'success' && (
            <Box sx={{ mt: 2 }}>
              <Alert severity="success" sx={{ mb: 3 }}>
                {successMessage}
              </Alert>
              <Button variant="contained" size="large" onClick={handleMainAction} fullWidth>
                ログインページへ
              </Button>
            </Box>
          )}

          {status === 'invalid' && (
            <Box sx={{ mt: 2 }}>
              <Alert severity="error" sx={{ mb: 3 }}>
                認証リンクが不正です。メールのリンクから再度お試しください。
              </Alert>
              <Button variant="outlined" size="large" onClick={handleMainAction} fullWidth>
                ログインページへ
              </Button>
            </Box>
          )}

          {status === 'error' && (
            <Box sx={{ mt: 2 }}>
              <Alert severity="error" sx={{ mb: 3 }}>
                認証に失敗しました。リンクの有効期限切れ、または既に認証済みの可能性があります。
              </Alert>
              <Button variant="outlined" size="large" onClick={handleMainAction} fullWidth>
                ログインページへ
              </Button>
            </Box>
          )}
        </CardContent>
      </Card>
    </Container>
  );
};

export default VerifyProfileUpdate;
