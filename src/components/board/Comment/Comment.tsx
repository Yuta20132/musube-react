// Comment.tsx
import React from 'react';
import { Box, Button, Typography } from '@mui/material';
import axios from 'axios';
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import CommentForm from './CommentForm';
import CommentList, { IComment } from './CommentList';
import { useNotification } from '../../../contexts/NotificationContext';
import { COMMENT_PAGE_SIZE, nextListOffset } from '../../../utils/listPagination';

interface CommentProps {
  postId: number | string;
  categoryId: number;
}

const apiUrl = process.env.REACT_APP_API_URL;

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
  postId: number | string,
  limit: number,
  offset: number
): Promise<IComment[]> => {
  const response = await axios.get(`${apiUrl}/posts/${postId}/comments`, {
    withCredentials: true,
    headers: {
      'Content-Type': 'application/json',
    },
    params: {
      limit,
      offset,
    },
  });

  const rows = Array.isArray(response.data.rows) ? response.data.rows : [];
  return rows.map((row: {
    comment_id: number | string;
    user_id: string;
    user_name?: string;
    comment_content: string;
    comment_created_at: string;
  }) => ({
    id: row.comment_id,
    post_id: postId,
    user_id: row.user_id,
    user_name: row.user_name,
    content: row.comment_content,
    created_at: row.comment_created_at,
  }));
};

const Comment: React.FC<CommentProps> = ({ postId, categoryId }) => {
  const { showNotification } = useNotification();
  const queryClient = useQueryClient();
  const { data: currentUserId = '' } = useQuery({
    queryKey: ['currentUser'],
    queryFn: fetchCurrentUser,
    staleTime: 5 * 60 * 1000,
  });
  const {
    data: commentPages,
    isLoading: isCommentsLoading,
    isError: isCommentsError,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ['comments', postId],
    queryFn: ({ pageParam }) => fetchComments(postId, COMMENT_PAGE_SIZE, pageParam),
    initialPageParam: 0,
    getNextPageParam: (lastPage, pages) =>
      nextListOffset(
        pages.reduce((count, page) => count + page.length, 0),
        lastPage.length,
        COMMENT_PAGE_SIZE
      ),
    enabled: Boolean(postId),
  });

  const comments = commentPages?.pages.flat() ?? [];

  const deleteCommentMutation = useMutation({
    mutationFn: async (commentId: number | string) => {
      await axios.delete(`${apiUrl}/comments`, {
        data: {
          comment_id: commentId,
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

  const handleDeleteComment = (commentId: number | string) => {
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
          コメントの取得に失敗しました
        </Typography>
      )}
      <CommentList 
        comments={comments} 
        onDeleteComment={handleDeleteComment} 
        currentUserId={currentUserId} 
      />
      {hasNextPage && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
          <Button
            variant="outlined"
            size="small"
            onClick={() => fetchNextPage()}
            disabled={isFetchingNextPage}
          >
            {isFetchingNextPage ? '読み込み中...' : '続きを読む'}
          </Button>
        </Box>
      )}
      <CommentForm
        postId={postId}
        categoryId={categoryId}
      />
    </Box>
  );
};

export default Comment;
