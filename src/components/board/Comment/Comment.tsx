// Comment.tsx
import React, { useState } from 'react';
import { Box, Button, Typography } from '@mui/material';
import axios from 'axios';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import CommentForm from './CommentForm';
import CommentList, { IComment } from './CommentList';
import { useNotification } from '../../../contexts/NotificationContext';
import { getUnauthenticatedAwareMessage } from '../../../utils/apiError';

interface CommentProps {
  postId: string | number;
  categoryId?: number;
}

const apiUrl = process.env.REACT_APP_API_URL;
const COMMENT_PAGE_SIZE = 20;

const fetchCurrentUser = async (): Promise<string> => {
  const response = await axios.get(`${apiUrl}/users/me`, {
    withCredentials: true,
    headers: {
      'Content-Type': 'application/json',
    },
  });
  return response.data.id;
};

const fetchComments = async (
  postId: string | number,
  offset: number
): Promise<{ comments: IComment[]; rowCount: number }> => {
  const response = await axios.get(`${apiUrl}/posts/${postId}/comments`, {
    withCredentials: true,
    headers: {
      'Content-Type': 'application/json',
    },
    params: {
      limit: COMMENT_PAGE_SIZE,
      offset,
    },
  });

  const rows = Array.isArray(response.data?.rows) ? response.data.rows : [];
  const rowCount = Number(response.data?.rowCounts);
  return {
    comments: rows.map((row: any) => ({
      id: row.comment_id,
      post_id: postId,
      user_id: row.user_id,
      user_name: row.user_name,
      content: row.comment_content,
      created_at: row.comment_created_at,
    })),
    rowCount: Number.isFinite(rowCount) ? rowCount : rows.length,
  };
};

const Comment: React.FC<CommentProps> = ({ postId, categoryId = 1 }) => {
  const { showNotification } = useNotification();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(0);
  const offset = page * COMMENT_PAGE_SIZE;
  const { data: currentUserId = '' } = useQuery({
    queryKey: ['currentUser'],
    queryFn: fetchCurrentUser,
    staleTime: 5 * 60 * 1000,
  });
  const {
    data,
    isLoading: isCommentsLoading,
    isError: isCommentsError,
    error: commentsError,
  } = useQuery({
    queryKey: ['comments', postId, page],
    queryFn: () => fetchComments(postId, offset),
    enabled: Boolean(postId),
  });
  const comments = data?.comments ?? [];
  const rowCount = data?.rowCount ?? comments.length;
  const hasNextPage = offset + comments.length < rowCount;

  const deleteCommentMutation = useMutation({
    mutationFn: async (commentId: string | number) => {
      await axios.delete(`${apiUrl}/comments`, {
        data: {
          comment_id: commentId,
          user_id: currentUserId,
        },
        withCredentials: true,
        headers: {
          'Content-Type': 'application/json',
        },
      });
    },
    onSuccess: async () => {
      showNotification('コメントを削除しました', 'success');
      await queryClient.invalidateQueries({ queryKey: ['comments', postId] });
    },
    onError: () => {
      showNotification('コメントの削除に失敗しました', 'error');
    },
  });

  const handleDeleteComment = (commentId: string | number) => {
    if (!window.confirm('このコメントを削除してもよろしいですか？')) {
      return;
    }

    deleteCommentMutation.mutate(commentId);
  };

  return (
    <Box sx={{ mt: 2 }}>
      <Typography variant="h6" sx={{ mb: 2 }}>
        コメント
      </Typography>
      {isCommentsLoading && (
        <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1 }}>
          コメントを読み込み中...
        </Typography>
      )}
      {isCommentsError && (
        <Typography variant="body2" color="error" sx={{ mb: 1 }}>
          {getUnauthenticatedAwareMessage(commentsError, 'コメントの取得に失敗しました')}
        </Typography>
      )}
      <CommentList 
        comments={comments} 
        onDeleteComment={handleDeleteComment} 
        currentUserId={currentUserId} 
      />
      <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, mb: 2 }}>
        <Button variant="outlined" size="small" disabled={page === 0 || isCommentsLoading} onClick={() => setPage((current) => Math.max(current - 1, 0))}>
          前のコメント
        </Button>
        <Button variant="outlined" size="small" disabled={!hasNextPage || isCommentsLoading} onClick={() => setPage((current) => current + 1)}>
          次のコメント
        </Button>
      </Box>
      <CommentForm
        postId={postId}
        categoryId={categoryId}
        userId={currentUserId}
      />
    </Box>
  );
};

export default Comment;
