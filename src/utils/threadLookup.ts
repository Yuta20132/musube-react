import axios from 'axios';
import { Thread } from '../components/board/typeThreads';
import { CategoryId, parseCategoryId, toApiCategoryId } from './categoryAccess';
import { LIST_MAX_LIMIT } from './listPagination';

const apiUrl = process.env.REACT_APP_API_URL;

type ThreadPostsResponse = {
  thread_title?: string;
  thread_description?: string;
  rows?: unknown;
};

const fetchCategoryThreadsPage = async (
  categoryId: CategoryId,
  offset: number
): Promise<Thread[]> => {
  const response = await axios.get(
    `${apiUrl}/threads/${toApiCategoryId(categoryId) ?? categoryId}`,
    {
      withCredentials: true,
      headers: {
        'Content-Type': 'application/json',
      },
      params: {
        limit: LIST_MAX_LIMIT,
        offset,
      },
    }
  );
  return Array.isArray(response.data) ? (response.data as Thread[]) : [];
};

export const findThreadInAccessibleCategories = async (
  threadId: string,
  accessibleCategoryIds: CategoryId[]
): Promise<Thread | undefined> => {
  for (const categoryId of accessibleCategoryIds) {
    let offset = 0;
    while (true) {
      const threads = await fetchCategoryThreadsPage(categoryId, offset);
      const matchedThread = threads.find((thread) => String(thread.id) === String(threadId));
      if (matchedThread) {
        return matchedThread;
      }
      if (threads.length < LIST_MAX_LIMIT) {
        break;
      }
      offset += LIST_MAX_LIMIT;
    }
  }
  return undefined;
};

export const fetchThreadById = async (
  threadId: string,
  accessibleCategoryIds: CategoryId[]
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

  const matchedThread = await findThreadInAccessibleCategories(threadId, accessibleCategoryIds);
  if (!matchedThread) {
    throw new Error('thread-not-found');
  }

  return {
    id: matchedThread.id,
    title: postsResponse.data.thread_title || matchedThread.title || '',
    description: postsResponse.data.thread_description || matchedThread.description || '',
    category_id: matchedThread.category_id,
    created_at: matchedThread.created_at,
    updated_at: matchedThread.updated_at,
    user_id: matchedThread.user_id,
  };
};

export const resolveThreadCategoryId = (thread: Thread): CategoryId =>
  parseCategoryId(thread.category_id) ?? 1;
