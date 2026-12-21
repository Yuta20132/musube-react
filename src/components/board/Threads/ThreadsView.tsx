import React, { useState } from 'react';
import {
  Typography,
  Button,
  Box,
  Container,
  Paper,
  Stack,
  Collapse,
  CircularProgress,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Forum as ForumIcon,
  Add as AddIcon,
} from '@mui/icons-material';
import axios from 'axios';
import { useQuery } from '@tanstack/react-query';
import PostForm from '../Post/PostForm';
import { Thread } from '../typeThreads';
import { useNavigate, useParams } from 'react-router-dom';
import PostView from '../Post/PostView';
import { useAuth } from '../../../contexts/AuthContext';
import { getAccessibleCategoryIds, parseCategoryId, toApiCategoryId } from '../../../utils/categoryAccess';

const apiUrl = process.env.REACT_APP_API_URL;

type ThreadPostsResponse = {
  thread_title?: string;
  thread_description?: string;
  rows?: unknown;
};

const fetchThreadById = async (
  threadId: string,
  accessibleCategoryIds: number[]
): Promise<Thread> => {
  const postsResponse = await axios.get<ThreadPostsResponse>(`${apiUrl}/threads/${threadId}/posts`, {
    withCredentials: true,
    headers: {
      'Content-Type': 'application/json',
    },
    params: {
      limit: 1,
      offset: 0,
    },
  });

  let matchedThread: Thread | undefined;

  for (const categoryId of accessibleCategoryIds) {
    const listResponse = await axios.get(`${apiUrl}/threads/${toApiCategoryId(categoryId) ?? categoryId}`, {
      withCredentials: true,
      headers: {
        'Content-Type': 'application/json',
      },
    });
    const threads = Array.isArray(listResponse.data) ? (listResponse.data as Thread[]) : [];
    matchedThread = threads.find((thread) => String(thread.id) === String(threadId));
    if (matchedThread) {
      break;
    }
  }

  return {
    id: matchedThread?.id ?? Number(threadId),
    title: postsResponse.data.thread_title || matchedThread?.title || '',
    description: postsResponse.data.thread_description || matchedThread?.description || '',
    category_id: matchedThread?.category_id,
    created_at: matchedThread?.created_at,
    updated_at: matchedThread?.updated_at,
    user_id: matchedThread?.user_id,
  };
};

const ThreadsView: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { userCategoryId } = useAuth();
  const [showPostForm, setShowPostForm] = useState<boolean>(false);
  const accessibleCategoryIds = getAccessibleCategoryIds(userCategoryId);

  const {
    data: thread,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['thread', id, accessibleCategoryIds.join(',')],
    queryFn: () => fetchThreadById(id as string, accessibleCategoryIds),
    enabled: Boolean(id),
  });

  const handlePostSuccess = () => {
    setShowPostForm(false);
  };

  if (!id) {
    return (
      <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Typography variant="h6" sx={{ color: 'text.secondary' }}>
          スレッドを選択してください
        </Typography>
      </Box>
    );
  }

  if (isLoading) {
    return (
      <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (isError || !thread) {
    return (
      <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2 }}>
        <Typography variant="h6" sx={{ color: 'text.secondary' }}>
          このスレッドを表示できません
        </Typography>
        <Button variant="outlined" onClick={() => navigate('/threads_page/1')}>
          掲示板に戻る
        </Button>
      </Box>
    );
  }

  const categoryId = parseCategoryId(thread.category_id) ?? 1;

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <Box
        sx={(theme) => ({
          background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
          color: 'white',
          py: { xs: 4, md: 6 },
          position: 'relative',
          overflow: 'hidden',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'url("data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%23ffffff" fill-opacity="0.05"%3E%3Ccircle cx="30" cy="30" r="4"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")',
          },
        })}
      >
        <Container maxWidth="lg">
          <Box sx={{ position: 'relative', zIndex: 1 }}>
            <Stack
              direction={{ xs: 'column', md: 'row' }}
              justifyContent="space-between"
              alignItems={{ xs: 'center', md: 'flex-start' }}
              spacing={3}
            >
              <Box sx={{ textAlign: { xs: 'center', md: 'left' } }}>
                <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 2, justifyContent: { xs: 'center', md: 'flex-start' } }}>
                  <ForumIcon sx={{ fontSize: 40 }} />
                  <Typography variant="h3" component="h1" sx={{ fontWeight: 800 }}>
                    {thread.title}
                  </Typography>
                </Stack>
                <Typography variant="h6" sx={{ opacity: 0.9, mb: 2 }}>
                  {thread.description}
                </Typography>
              </Box>

              <Button
                variant="contained"
                size="large"
                startIcon={<ArrowBackIcon />}
                onClick={() => navigate(`/threads_page/${categoryId}`)}
                sx={{
                  bgcolor: 'white',
                  color: 'primary.main',
                  px: 4,
                  py: 1.5,
                  '&:hover': {
                    bgcolor: 'grey.100',
                    transform: 'translateY(-2px)',
                  },
                }}
              >
                掲示板に戻る
              </Button>
            </Stack>
          </Box>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Paper
          elevation={1}
          sx={{
            p: 3,
            mb: 4,
            position: 'sticky',
            top: 0,
            zIndex: 10,
            backdropFilter: 'blur(10px)',
            bgcolor: 'rgba(255, 255, 255, 0.95)',
          }}
        >
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            spacing={2}
            alignItems={{ xs: 'stretch', md: 'center' }}
            justifyContent="space-between"
          >
            <Typography variant="h6" sx={{ color: 'text.primary' }}>
              投稿一覧
            </Typography>

            <Button
              variant={showPostForm ? 'outlined' : 'contained'}
              startIcon={<AddIcon />}
              onClick={() => setShowPostForm(!showPostForm)}
              sx={{
                px: 3,
                py: 1.5,
              }}
            >
              {showPostForm ? '投稿をキャンセル' : '新しい投稿を作成'}
            </Button>
          </Stack>
        </Paper>

        <Collapse in={showPostForm}>
          <Box sx={{ mb: 4 }}>
            <PostForm
              getThreadId={id}
              categoryId={categoryId}
              onPostSuccess={handlePostSuccess}
            />
          </Box>
        </Collapse>

        <Box>
          <PostView threadId={id} categoryId={categoryId} />
        </Box>
      </Container>
    </Box>
  );
}

export default ThreadsView;
