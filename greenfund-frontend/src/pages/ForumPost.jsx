import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { forumService } from '../api/forum';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import Icon from '../components/Icon';

const ForumPost = () => {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [newComment, setNewComment] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchPost();
    fetchComments();
  }, [id, page]);

  const fetchPost = async () => {
    try {
      const data = await forumService.getPost(id);
      setPost(data);
    } catch (err) {
      setError('Failed to load post. Please try again later.');
      console.error(err);
    }
  };

  const fetchComments = async () => {
    try {
      setLoading(true);
      const data = await forumService.getComments(id, page, 10);
      setComments(data.items);
      setTotalPages(Math.ceil(data.total / 10));
    } catch (err) {
      setError('Failed to load comments. Please try again later.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCommentChange = (e) => {
    setNewComment(e.target.value);
  };

  const handleSubmitComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    
    try {
      await forumService.createComment(id, { content: newComment });
      setNewComment('');
      fetchComments();
      fetchPost(); // Refresh post to update comment count
    } catch (err) {
      setError('Failed to post comment. Please try again.');
      console.error(err);
    }
  };

  const fadeInUp = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: 20 },
  };

  if (loading && !post) {
    return (
      <div className="app-layout">
        <Sidebar />
        <main className="main-content">
          <Navbar />
          <div className="forum-post-loading">
            <Icon name="hourglass_empty" className="forum-post-loading__icon" />
            <p>Loading discussion...</p>
          </div>
        </main>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="app-layout">
        <Sidebar />
        <main className="main-content">
          <Navbar />
          <div className="forum-post-error">
            <Icon name="error" className="forum-post-error__icon" />
            <h3>Post not found</h3>
            <p>The discussion you're looking for doesn't exist</p>
            <Link to="/forum" className="btn btn--primary">
              <Icon name="arrow_back" />
              Return to Forum
            </Link>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <Navbar />
        <motion.div 
          className="forum-post-page"
          initial="initial"
          animate="animate"
          exit="exit"
          variants={fadeInUp}
          transition={{ duration: 0.4 }}
        >
          <header className="forum-post-header">
            <Link to="/forum" className="btn btn--secondary">
              <Icon name="arrow_back" />
              Back to Forum
            </Link>
          </header>

          <motion.div 
            className="forum-post-content"
            variants={fadeInUp}
            transition={{ delay: 0.2 }}
          >
            <div className="forum-post-main">
              <div className="forum-post-details">
                <div className="forum-post-details__meta">
                  <h1 className="forum-post-details__title">{post.title}</h1>
                  <div className="forum-post-details__info">
                    <span className="forum-post-details__author">
                      <Icon name="person" />
                      {post.author_id}
                    </span>
                    <span className="forum-post-details__date">
                      <Icon name="schedule" />
                      {new Date(post.created_at).toLocaleDateString()}
                    </span>
                    <span className="forum-post-details__comments">
                      <Icon name="chat" />
                      {post.comments_count || 0} comments
                    </span>
                  </div>
                </div>
                <p className="forum-post-details__content">{post.content}</p>
                {post.tags && (
                  <div className="forum-post-details__tags">
                    {post.tags.split(',').map((tag, i) => (
                      <span key={i} className="forum-post-details__tag">
                        {tag.trim()}
                      </span>
                    ))}
                  </div>
                )}
                <div className="forum-post-details__actions">
                  <button className="btn btn--icon">
                    <Icon name="thumb_up" />
                  </button>
                  <button className="btn btn--icon">
                    <Icon name="bookmark" />
                  </button>
                  <button className="btn btn--icon">
                    <Icon name="share" />
                  </button>
                </div>
              </div>

              <motion.div 
                className="forum-post-comments"
                variants={fadeInUp}
                transition={{ delay: 0.3 }}
              >
                <div className="forum-post-comments__header">
                  <h2 className="forum-post-comments__title">
                    Comments ({post.comments_count || 0})
                  </h2>
                  <button className="btn btn--secondary">
                    <Icon name="filter_list" />
                    Sort by Latest
                  </button>
                </div>

                <div className="forum-post-new-comment">
                  {error && (
                    <div className="forum-post-new-comment__error">
                      <Icon name="error" />
                      {error}
                    </div>
                  )}
                  <form onSubmit={handleSubmitComment} className="forum-post-new-comment__form">
                    <div className="form-group">
                      <textarea
                        id="comment"
                        value={newComment}
                        onChange={handleCommentChange}
                        rows="3"
                        placeholder="Share your thoughts..."
                        required
                      ></textarea>
                    </div>
                    <button type="submit" className="btn btn--primary">
                      <Icon name="send" />
                      Post Comment
                    </button>
                  </form>
                </div>

                <div className="forum-post-comments__list">
                  {loading ? (
                    <div className="forum-post-comments__loading">
                      <Icon name="hourglass_empty" />
                      <p>Loading comments...</p>
                    </div>
                  ) : comments.length === 0 ? (
                    <div className="forum-post-comments__empty">
                      <Icon name="chat" />
                      <h3>No comments yet</h3>
                      <p>Be the first to share your thoughts!</p>
                    </div>
                  ) : (
                    comments.map((comment, index) => (
                      <motion.div
                        key={comment.id}
                        className="forum-post-comment"
                        variants={fadeInUp}
                        transition={{ delay: 0.1 * (index + 1) }}
                      >
                        <div className="forum-post-comment__header">
                          <div className="forum-post-comment__author">
                            <Icon name="person" />
                            {comment.author_id}
                          </div>
                          <div className="forum-post-comment__date">
                            <Icon name="schedule" />
                            {new Date(comment.created_at).toLocaleDateString()}
                          </div>
                        </div>
                        <p className="forum-post-comment__content">{comment.content}</p>
                        <div className="forum-post-comment__actions">
                          <button className="btn btn--icon">
                            <Icon name="thumb_up" />
                          </button>
                          <button className="btn btn--icon">
                            <Icon name="reply" />
                          </button>
                        </div>
                      </motion.div>
                    ))
                  )}
                </div>

                {totalPages > 1 && (
                  <div className="forum-post-comments__pagination">
                    <button 
                      className="btn btn--secondary"
                      onClick={() => setPage(Math.max(1, page - 1))} 
                      disabled={page === 1}
                    >
                      <Icon name="chevron_left" />
                      Previous
                    </button>
                    <span className="forum-post-comments__page">
                      Page {page} of {totalPages}
                    </span>
                    <button 
                      className="btn btn--secondary"
                      onClick={() => setPage(Math.min(totalPages, page + 1))} 
                      disabled={page === totalPages}
                    >
                      Next
                      <Icon name="chevron_right" />
                    </button>
                  </div>
                )}
              </motion.div>
            </div>
          </motion.div>
        </motion.div>
      </main>
    </div>
  );
};

export default ForumPost;