import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
import {
  captureEmailLinkTokenFromLocation,
  clearEmailLinkToken,
  runEmailLinkRequest,
} from '../../../utils/emailLinkToken';

const apiUrl = process.env.REACT_APP_API_URL;

type VerifyStatus = 'pending' | 'success' | 'error' | 'invalid';

const VerifyProfileUpdate: React.FC = () => {
  const navigate = useNavigate();
  const { isLoggedIn } = useAuth();
  const [token] = useState(() => captureEmailLinkTokenFromLocation('/verify-profile'));
  const [status, setStatus] = useState<VerifyStatus>('pending');

  const verifyProfileUpdate = useCallback(async () => {
    if (!token) {
      setStatus('invalid');
      return;
    }

    setStatus('pending');
    try {
      await runEmailLinkRequest('/verify-profile', () =>
        axios.post(`${apiUrl}/users/verify-profile`, { token })
      );
      clearEmailLinkToken('/verify-profile');
      setStatus('success');
    } catch {
      setStatus('error');
    }
  }, [token]);

  useEffect(() => {
    void verifyProfileUpdate();
  }, [verifyProfileUpdate]);

  const handleMainAction = () => {
    navigate(isLoggedIn ? '/profile' : '/login');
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
                プロフィール変更を確認しました。
              </Alert>
              <Button variant="contained" size="large" onClick={handleMainAction} fullWidth>
                {isLoggedIn ? 'プロフィールへ戻る' : 'ログインページへ'}
              </Button>
            </Box>
          )}

          {status === 'invalid' && (
            <Box sx={{ mt: 2 }}>
              <Alert severity="error" sx={{ mb: 3 }}>
                認証リンクが不正です。メールのリンクから再度開いてください。
              </Alert>
              <Button variant="outlined" size="large" onClick={handleMainAction} fullWidth>
                {isLoggedIn ? 'プロフィールへ戻る' : 'ログインページへ'}
              </Button>
            </Box>
          )}

          {status === 'error' && (
            <Box sx={{ mt: 2 }}>
              <Alert severity="error" sx={{ mb: 3 }}>
                認証に失敗しました。リンクの有効期限切れ、または既に認証済みの可能性があります。
              </Alert>
              <Button variant="outlined" size="large" onClick={() => void verifyProfileUpdate()} fullWidth>
                リトライ
              </Button>
            </Box>
          )}
        </CardContent>
      </Card>
    </Container>
  );
};

export default VerifyProfileUpdate;
