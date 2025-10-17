import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { forumService } from '../api/forum';
import Icon from '../components/Icon';
import '../styles/Forum.css';

const Forum = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [newPost, setNewPost] = useState({ title: '', content: '', tags: '' });
  const [filter, setFilter] = useState('all'); // all, questions, discussions, tips

  useEffect(() => {
    fetchPosts();
  }, [page, filter]);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const data = await forumService.getPosts(page, 10, filter);
      setPosts(data.items || []);
      setTotalPages(Math.max(1, Math.ceil((data.total || 0) / 10)));
    } catch (err) {
      setError('Failed to load posts. Please try again later.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewPost({ ...newPost, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await forumService.createPost(newPost);
      setNewPost({ title: '', content: '', tags: '' });
      fetchPosts();
    } catch (err) {
      setError('Failed to create post. Please try again.');
      console.error(err);
    }
  };

  const fadeInUp = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: 20 },
  };

  return (
    <div className="page-container">
      <motion.div 
        className="forum-page"
        initial="initial"
        animate="animate"
        exit="exit"
        variants={fadeInUp}
        transition={{ duration: 0.4 }}
      >
          <header className="forum-header">
            <div>
              <motion.h1 
                variants={fadeInUp} 
                transition={{ delay: 0.1 }}
                className="forum-title"
              >
                Community Forum
              </motion.h1>
              <motion.p 
                variants={fadeInUp}
                transition={{ delay: 0.2 }}
                className="forum-subtitle"
              >
                Connect, share, and learn from other sustainable farmers
              </motion.p>
            </div>
            <motion.button
              variants={fadeInUp}
              transition={{ delay: 0.3 }}
              className="btn btn--primary"
              onClick={() => document.getElementById('newPostForm').scrollIntoView({ behavior: 'smooth' })}
            >
              <Icon name="edit" />
              Create Post
            </motion.button>
          </header>

          <motion.div 
            className="forum-filters"
            variants={fadeInUp}
            transition={{ delay: 0.3 }}
          >
            <div className="forum-search">
              <Icon name="search" className="forum-search__icon" />
              <input
                type="text"
                placeholder="Search discussions..."
                className="forum-search__input"
              />
            </div>
            <div className="forum-filter">
              <button 
                className={`btn btn--secondary${filter === 'all' ? ' is-active' : ''}`}
                onClick={() => setFilter('all')}
              >
                All Posts
              </button>
              <button 
                className={`btn btn--secondary${filter === 'questions' ? ' is-active' : ''}`}
                onClick={() => setFilter('questions')}
              >
                Questions
              </button>
              <button 
                className={`btn btn--secondary${filter === 'discussions' ? ' is-active' : ''}`}
                onClick={() => setFilter('discussions')}
              >
                Discussions
              </button>
              <button 
                className={`btn btn--secondary${filter === 'tips' ? ' is-active' : ''}`}
                onClick={() => setFilter('tips')}
              >
                Tips & Tricks
              </button>
            </div>
          </motion.div>

          <div className="forum-content">
            <motion.div 
              className="forum-posts"
              variants={fadeInUp}
              transition={{ delay: 0.4 }}
            >
              {loading ? (
                <div className="forum-loading">
                  <Icon name="hourglass_empty" className="forum-loading__icon" />
                  <p>Loading discussions...</p>
                </div>
              ) : posts.length === 0 ? (
                <div className="forum-empty">
                  <Icon name="forum" className="forum-empty__icon" />
                  <h3>No posts yet</h3>
                  <p>Start a discussion or ask a question</p>
                  <button className="btn btn--primary">
                    <Icon name="edit" />
                    Create Your First Post
                  </button>
                </div>
              ) : (
                posts.map((post, index) => (
                  <motion.div
                    key={post.id}
                    variants={fadeInUp}
                    transition={{ delay: 0.1 * (index + 1) }}
                    className="forum-post"
                  >
                    <div className="forum-post__header">
                      <h2 className="forum-post__title">{post.title}</h2>
                      <div className="forum-post__meta">
                        <span className="forum-post__author">
                          <Icon name="person" />
                          {post.author_id}
                        </span>
                        <span className="forum-post__date">
                          <Icon name="schedule" />
                          {new Date(post.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    <p className="forum-post__content">{post.content}</p>
                    {post.tags && (
                      <div className="forum-post__tags">
                        {post.tags.split(',').map((tag, i) => (
                          <span key={i} className="forum-post__tag">
                            {tag.trim()}
                          </span>
                        ))}
                      </div>
                    )}
                    <div className="forum-post__footer">
                      <Link to={`/forum/${post.id}`} className="forum-post__comments">
                        <Icon name="chat" />
                        {post.comments_count || 0} comments
                      </Link>
                      <div className="forum-post__actions">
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
                  </motion.div>
                ))
              )}

              {totalPages > 1 && (
                <div className="forum-pagination">
                  <button 
                    className="btn btn--secondary"
                    onClick={() => setPage(Math.max(1, page - 1))} 
                    disabled={page === 1}
                  >
                    <Icon name="chevron_left" />
                    Previous
                  </button>
                  <span className="forum-pagination__info">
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

            <motion.div 
              className="forum-sidebar"
              variants={fadeInUp}
              transition={{ delay: 0.5 }}
            >
              <div className="forum-new-post" id="newPostForm">
                <div className="forum-new-post__header">
                  <h2 className="forum-new-post__title">
                    <Icon name="edit" />
                    Create a New Post
                  </h2>
                </div>
                {error && (
                  <div className="forum-new-post__error">
                    <Icon name="error" />
                    {error}
                  </div>
                )}
                <form onSubmit={handleSubmit} className="forum-new-post__form">
                  <div className="form-group">
                    <label htmlFor="title">Title</label>
                    <input
                      type="text"
                      id="title"
                      name="title"
                      value={newPost.title}
                      onChange={handleInputChange}
                      placeholder="What's on your mind?"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="content">Content</label>
                    <textarea
                      id="content"
                      name="content"
                      value={newPost.content}
                      onChange={handleInputChange}
                      rows="4"
                      placeholder="Share your thoughts..."
                      required
                    ></textarea>
                  </div>
                  <div className="form-group">
                    <label htmlFor="tags">Tags</label>
                    <input
                      type="text"
                      id="tags"
                      name="tags"
                      value={newPost.tags}
                      onChange={handleInputChange}
                      placeholder="Add tags separated by commas"
                    />
                  </div>
                  <button type="submit" className="btn btn--primary btn--block">
                    <Icon name="send" />
                    Post Discussion
                  </button>
                </form>
              </div>

              <div className="forum-trending">
                <h3 className="forum-trending__title">
                  <Icon name="trending_up" />
                  Trending Topics
                </h3>
                <div className="forum-trending__tags">
                  <span className="forum-trending__tag">#SustainableFarming</span>
                  <span className="forum-trending__tag">#WaterConservation</span>
                  <span className="forum-trending__tag">#OrganicFarming</span>
                  <span className="forum-trending__tag">#SoilHealth</span>
                </div>
              </div>
            </motion.div>
          </div>
      </motion.div>
    </div>
  );
};

export default Forum;