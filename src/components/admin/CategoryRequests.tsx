import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Container,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import axios from 'axios';
import { CATEGORY_LABELS, parseCategoryId } from '../../utils/categoryAccess';
import { useAuth } from '../../contexts/AuthContext';

const apiUrl = process.env.REACT_APP_API_URL;

interface CategoryRequestRow {
  id: string;
  user_id: string;
  category_id: string;
  status: string;
  email_confirmed_at: string | null;
  created_at: string;
}

const categoryLabel = (categoryId: string): string => {
  const parsed = parseCategoryId(categoryId);
  return parsed ? CATEGORY_LABELS[parsed] : categoryId;
};

const CategoryRequests: React.FC = () => {
  const { isAdmin } = useAuth();
  const [rows, setRows] = useState<CategoryRequestRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actingId, setActingId] = useState<string | null>(null);

  const loadRequests = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get(`${apiUrl}/admin/category-requests`, {
        withCredentials: true,
        headers: { 'Content-Type': 'application/json' },
      });
      const nextRows = Array.isArray(response.data?.rows) ? response.data.rows : [];
      setRows(nextRows);
    } catch {
      setRows([]);
      setError('所属申請の取得に失敗しました。');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAdmin) {
      loadRequests();
    } else {
      setLoading(false);
    }
  }, [isAdmin, loadRequests]);

  const reviewRequest = async (id: string, approved: boolean) => {
    setActingId(id);
    setError(null);
    try {
      await axios.patch(
        `${apiUrl}/admin/category-requests/${id}`,
        { approved },
        {
          withCredentials: true,
          headers: { 'Content-Type': 'application/json' },
        }
      );
      await loadRequests();
    } catch {
      setError(approved ? '承認に失敗しました。メール認証が完了しているか確認してください。' : '却下に失敗しました。');
    } finally {
      setActingId(null);
    }
  };

  if (!isAdmin) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Alert severity="error">この画面は管理者だけが利用できます。</Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Typography variant="h5" sx={{ mb: 2, fontWeight: 700 }}>
        所属申請
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        企業会員と医療会員の申請を確認し、承認または却下します。承認はメール認証の完了後に行えます。
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
          <CircularProgress />
        </Box>
      ) : rows.length === 0 ? (
        <Alert severity="info">確認待ちの所属申請はありません。</Alert>
      ) : (
        <Stack spacing={2}>
          {rows.map((row) => {
            const emailConfirmed = Boolean(row.email_confirmed_at);
            return (
              <Paper key={row.id} sx={{ p: 2 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                  {categoryLabel(row.category_id)}への申請
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  申請ID: {row.id}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  ユーザーID: {row.user_id}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  メール認証: {emailConfirmed ? '完了' : '未完了'}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  受付日時: {row.created_at}
                </Typography>
                <Stack direction="row" spacing={1}>
                  <Button
                    variant="contained"
                    disabled={!emailConfirmed || actingId === row.id}
                    onClick={() => reviewRequest(row.id, true)}
                  >
                    承認
                  </Button>
                  <Button
                    variant="outlined"
                    color="inherit"
                    disabled={actingId === row.id}
                    onClick={() => reviewRequest(row.id, false)}
                  >
                    却下
                  </Button>
                </Stack>
              </Paper>
            );
          })}
        </Stack>
      )}
    </Container>
  );
};

export default CategoryRequests;
