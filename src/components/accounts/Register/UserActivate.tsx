import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  Box,
  Container,
  Card,
  CardContent,
  Typography,
  Button,
  CircularProgress,
  Alert,
} from '@mui/material';
import { readAndStripQueryToken } from '../../../utils/urlToken';

const apiUrl = process.env.REACT_APP_API_URL;

const UserActivate: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const [activationStatus, setActivationStatus] = useState<'pending' | 'success' | 'error'>('pending');

  useEffect(() => {
    const token = readAndStripQueryToken(location.search);

    const activateUser = async () => {
      if (!token) {
        setActivationStatus('error');
        return;
      }

      try {
        await axios.post(`${apiUrl}/users/verify`, { token });
        setActivationStatus('success');
      } catch {
        setActivationStatus('error');
      }
    };

    activateUser();
  }, [location.search]);

  const handleLoginForm = () => navigate('/login');

  return (
    <Container maxWidth="sm" sx={{ mt: 8 }}>
      <Card elevation={6} sx={{ borderRadius: 2, overflow: 'hidden' }}>
        <CardContent sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="h4" gutterBottom>
            アカウントのアクティベート
          </Typography>

          {activationStatus === 'pending' && (
            <Box sx={{ mt: 2, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <CircularProgress />
              <Typography variant="body1" sx={{ mt: 2 }}>
                アカウントをアクティベート中です...
              </Typography>
            </Box>
          )}

          {activationStatus === 'success' && (
            <Box sx={{ mt: 2 }}>
              <Alert severity="success" sx={{ mb: 3 }}>
                アカウントが正常にアクティベートされました。
              </Alert>
              <Alert severity="info" sx={{ mb: 3 }}>
                企業会員または医療会員として申請した場合、メール認証のあとも管理者の承認が終わるまで所属は反映されません。承認までは一般会員として利用できます。
              </Alert>
              <Button variant="contained" size="large" onClick={handleLoginForm} fullWidth>
                ログインページへ
              </Button>
            </Box>
          )}

          {activationStatus === 'error' && (
            <Box sx={{ mt: 2 }}>
              <Alert severity="error" sx={{ mb: 3 }}>
                アカウントのアクティベーションに失敗しました。メールのリンクから再度お試しください。
              </Alert>
              <Button variant="outlined" size="large" onClick={handleLoginForm} fullWidth>
                ログインページへ
              </Button>
            </Box>
          )}
        </CardContent>
      </Card>
    </Container>
  );
};

export default UserActivate;
