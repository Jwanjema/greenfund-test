import axiosInstance from './axios';

export const forumService = {
  // Posts
  getPosts: async (page = 1, limit = 10) => {
    const response = await axiosInstance.get(`/forum/posts?page=${page}&limit=${limit}`);
    return response.data;
  },

  getPost: async (id) => {
    const response = await axiosInstance.get(`/forum/posts/${id}`);
    return response.data;
  },

  createPost: async (postData) => {
    const response = await axiosInstance.post('/forum/posts', postData);
    return response.data;
  },

  updatePost: async (id, postData) => {
    const response = await axiosInstance.put(`/forum/posts/${id}`, postData);
    return response.data;
  },

  deletePost: async (id) => {
    const response = await axiosInstance.delete(`/forum/posts/${id}`);
    return response.data;
  },

  // Comments
  getComments: async (postId, page = 1, limit = 10) => {
    const response = await axiosInstance.get(`/forum/posts/${postId}/comments?page=${page}&limit=${limit}`);
    return response.data;
  },

  createComment: async (postId, commentData) => {
    const response = await axiosInstance.post(`/forum/posts/${postId}/comments`, commentData);
    return response.data;
  },

  updateComment: async (postId, commentId, commentData) => {
    const response = await axiosInstance.put(`/forum/posts/${postId}/comments/${commentId}`, commentData);
    return response.data;
  },

  deleteComment: async (postId, commentId) => {
    const response = await axiosInstance.delete(`/forum/posts/${postId}/comments/${commentId}`);
    return response.data;
  }
};

export default forumService;