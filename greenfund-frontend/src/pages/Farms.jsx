import { useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from '../api/axios';
import FarmCard from '../components/FarmCard';
import Icon from '../components/Icon';
import '../styles/Farms.css';

const Farms = () => {
  const [farms, setFarms] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [sortField, setSortField] = useState('name');
  const [sortDirection, setSortDirection] = useState('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [filters, setFilters] = useState({
    search: '',
    location: '',
    minSize: '',
    maxSize: '',
  });
  const [form, setForm] = useState({
    name: '',
    location: '',
    size_hectares: '',
    crops: '',
    description: '',
    farmType: 'crop',
  });

  const ITEMS_PER_PAGE = 10;

  const fadeInUp = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: 20 },
  };

  const fetchFarms = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get('/farms');
      setFarms(data?.items || []);
    } catch (e) {
      // Demo data fallback
      setFarms([
        { id: 1, name: 'Green Valley Farm', location: 'Nairobi, Kenya', size_hectares: 5.2, crops: ['Maize', 'Beans'], carbon_footprint: 120 },
        { id: 2, name: 'Sunrise Plantation', location: 'Mombasa, Kenya', size_hectares: 3.8, crops: ['Coffee', 'Bananas'], carbon_footprint: 85 },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchFarms(); }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const createFarm = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...form, crops: form.crops.split(',').map((c) => c.trim()) };
      await axios.post('/farms', payload);
      setForm({ name: '', location: '', size_hectares: '', crops: '' });
      fetchFarms();
    } catch (e) {
      setError('Could not create farm. Check inputs and try again.');
    }
  };

  const filteredAndSortedFarms = useMemo(() => {
    // First apply filters
    let result = farms.filter((farm) => {
      const matchesSearch = !filters.search || 
        farm.name.toLowerCase().includes(filters.search.toLowerCase()) ||
        farm.location.toLowerCase().includes(filters.search.toLowerCase());
      
      const matchesLocation = !filters.location ||
        farm.location.toLowerCase().includes(filters.location.toLowerCase());
      
      const matchesSize = (!filters.minSize || farm.size_hectares >= Number(filters.minSize)) &&
        (!filters.maxSize || farm.size_hectares <= Number(filters.maxSize));
      
      return matchesSearch && matchesLocation && matchesSize;
    });

    // Then sort
    result.sort((a, b) => {
      let compareResult = 0;
      
      if (sortField === 'name') {
        compareResult = a.name.localeCompare(b.name);
      } else if (sortField === 'location') {
        compareResult = a.location.localeCompare(b.location);
      } else if (sortField === 'size_hectares') {
        compareResult = a.size_hectares - b.size_hectares;
      } else if (sortField === 'carbon_footprint') {
        compareResult = a.carbon_footprint - b.carbon_footprint;
      }
      
      return sortDirection === 'asc' ? compareResult : -compareResult;
    });

    return result;
  }, [farms, filters, sortField, sortDirection]);

  const paginatedFarms = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredAndSortedFarms.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredAndSortedFarms, currentPage]);

  const totalPages = Math.ceil(filteredAndSortedFarms.length / ITEMS_PER_PAGE);

  const handleSort = (field) => {
    if (field === sortField) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const handleFilterChange = (field, value) => {
    setFilters(prev => ({ ...prev, [field]: value }));
    setCurrentPage(1); // Reset to first page when filters change
  };

  const resetFilters = () => {
    setFilters({
      search: '',
      location: '',
      minSize: '',
      maxSize: '',
    });
    setSortField('name');
    setSortDirection('asc');
    setCurrentPage(1);
  };

  const renderSortIcon = (field) => {
    if (sortField !== field) return <Icon name="unfold_more" />;
    return sortDirection === 'asc' ? <Icon name="expand_less" /> : <Icon name="expand_more" />;
  };

  return (
    <div className="page-container">
      <AnimatePresence mode="wait">
        <motion.div
          className="farms-page"
          initial="initial"
          animate="animate"
          exit="exit"
          variants={fadeInUp}
          transition={{ duration: 0.4 }}
        >
            <header className="farms-page__header">
              <div>
                <motion.h1 
                  variants={fadeInUp} 
                  transition={{ delay: 0.1 }}
                >
                  Your Farms
                </motion.h1>
                <motion.p 
                  className="farms-page__subtitle"
                  variants={fadeInUp}
                  transition={{ delay: 0.2 }}
                >
                  Browse, add, and manage your farm data.
                </motion.p>
              </div>
              <button 
                className="btn btn--primary"
                onClick={() => setIsModalOpen(true)}
              >
                <Icon name="add" />
                Add New Farm
              </button>
            </header>

            <motion.div
              className="farms-filters"
              variants={fadeInUp}
              transition={{ delay: 0.3 }}
            >
              <div className="farms-filters__search">
                <Icon name="search" className="farms-filters__search-icon" />
                <input
                  type="text"
                  placeholder="Search farms..."
                  value={filters.search}
                  onChange={(e) => handleFilterChange('search', e.target.value)}
                  className="farms-filters__search-input"
                />
              </div>

              <div className="farms-filters__actions">
                <div className="farms-filters__group">
                  <input
                    type="text"
                    placeholder="Filter by location"
                    value={filters.location}
                    onChange={(e) => handleFilterChange('location', e.target.value)}
                    className="farms-filters__input"
                  />
                </div>
                
                <div className="farms-filters__group farms-filters__group--size">
                  <input
                    type="number"
                    placeholder="Min size"
                    value={filters.minSize}
                    onChange={(e) => handleFilterChange('minSize', e.target.value)}
                    className="farms-filters__input"
                  />
                  <span>to</span>
                  <input
                    type="number"
                    placeholder="Max size"
                    value={filters.maxSize}
                    onChange={(e) => handleFilterChange('maxSize', e.target.value)}
                    className="farms-filters__input"
                  />
                  <span>hectares</span>
                </div>

                <button 
                  className="btn btn--secondary btn--icon"
                  onClick={resetFilters}
                >
                  <Icon name="refresh" />
                  Reset
                </button>
              </div>
            </motion.div>

            <motion.div 
              className="farm-list"
              variants={fadeInUp}
              transition={{ delay: 0.4 }}
            >
              <div className="farm-list__header">
                <h2 className="farm-list__title">
                  All Farms
                  <span className="farm-list__count">
                    ({filteredAndSortedFarms.length})
                  </span>
                </h2>
              </div>

              {loading ? (
                <div className="farm-list__loading">
                  <div className="dashboard-loading__spinner"></div>
                  <p>Loading farms...</p>
                </div>
              ) : filteredAndSortedFarms.length === 0 ? (
                <div className="farm-list__empty">
                  <Icon name="agriculture" className="farm-list__empty-icon" />
                  <h3>No farms found</h3>
                  <p>Try adjusting your filters or add a new farm</p>
                  <button 
                    className="btn btn--primary"
                    onClick={() => setIsModalOpen(true)}
                  >
                    <Icon name="add" />
                    Add New Farm
                  </button>
                </div>
              ) : (
                <>
                  <div className="farm-list__table-container">
                    <table className="farm-list__table">
                      <thead>
                        <tr>
                          <th onClick={() => handleSort('name')}>
                            Farm Name {renderSortIcon('name')}
                          </th>
                          <th onClick={() => handleSort('location')}>
                            Location {renderSortIcon('location')}
                          </th>
                          <th onClick={() => handleSort('size_hectares')}>
                            Size (Hectares) {renderSortIcon('size_hectares')}
                          </th>
                          <th onClick={() => handleSort('carbon_footprint')}>
                            Carbon Footprint {renderSortIcon('carbon_footprint')}
                          </th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {paginatedFarms.map((farm) => (
                          <tr key={farm.id}>
                            <td>
                              <div className="farm-list__name">
                                <Icon name="agriculture" />
                                {farm.name}
                              </div>
                            </td>
                            <td>
                              <div className="farm-list__location">
                                <Icon name="location_on" />
                                {farm.location}
                              </div>
                            </td>
                            <td>{farm.size_hectares.toFixed(1)}</td>
                            <td>
                              <div className="farm-list__emissions">
                                <Icon name="co2" />
                                {farm.carbon_footprint} kg
                              </div>
                            </td>
                            <td>
                              <div className="farm-list__actions">
                                <button className="btn btn--secondary btn--icon">
                                  <Icon name="visibility" />
                                  View
                                </button>
                                <button className="btn btn--secondary btn--icon">
                                  <Icon name="edit" />
                                </button>
                                <button className="btn btn--secondary btn--icon">
                                  <Icon name="more_vert" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="farm-list__pagination">
                    <div className="farm-list__pagination-info">
                      Showing {((currentPage - 1) * ITEMS_PER_PAGE) + 1} to{' '}
                      {Math.min(currentPage * ITEMS_PER_PAGE, filteredAndSortedFarms.length)} of{' '}
                      {filteredAndSortedFarms.length} farms
                    </div>
                    <div className="farm-list__pagination-controls">
                      <button
                        className="btn btn--secondary btn--icon"
                        onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                        disabled={currentPage === 1}
                      >
                        <Icon name="chevron_left" />
                        Previous
                      </button>
                      <div className="farm-list__pagination-pages">
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                          <button
                            key={page}
                            className={`farm-list__pagination-page ${
                              page === currentPage ? 'is-active' : ''
                            }`}
                            onClick={() => setCurrentPage(page)}
                          >
                            {page}
                          </button>
                        ))}
                      </div>
                      <button
                        className="btn btn--secondary btn--icon"
                        onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                        disabled={currentPage === totalPages}
                      >
                        Next
                        <Icon name="chevron_right" />
                      </button>
                    </div>
                  </div>
                </>
              )}
            </motion.div>

            {/* Add Farm Modal */}
            <AnimatePresence>
              {isModalOpen && (
                <motion.div
                  className="modal-overlay"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <motion.div
                    className="modal"
                    initial={{ opacity: 0, y: 50 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 50 }}
                  >
                    <div className="modal__header">
                      <h2>Add New Farm</h2>
                      <button
                        className="modal__close"
                        onClick={() => setIsModalOpen(false)}
                      >
                        <Icon name="close" />
                      </button>
                    </div>

                    <form onSubmit={createFarm} className="form">
                      <div className="form-group">
                        <label className="form-label">Farm Name</label>
                        <input
                          type="text"
                          name="name"
                          value={form.name}
                          onChange={handleChange}
                          className="form-input"
                          required
                        />
                      </div>

                      <div className="form-group">
                        <label className="form-label">Location</label>
                        <input
                          type="text"
                          name="location"
                          value={form.location}
                          onChange={handleChange}
                          className="form-input"
                          required
                        />
                      </div>

                      <div className="form-row">
                        <div className="form-group">
                          <label className="form-label">Size (Hectares)</label>
                          <input
                            type="number"
                            name="size_hectares"
                            value={form.size_hectares}
                            onChange={handleChange}
                            className="form-input"
                            required
                            min="0"
                            step="0.1"
                          />
                        </div>

                        <div className="form-group">
                          <label className="form-label">Farm Type</label>
                          <select
                            name="farmType"
                            value={form.farmType}
                            onChange={handleChange}
                            className="form-input"
                          >
                            <option value="crop">Crop Farm</option>
                            <option value="livestock">Livestock Farm</option>
                            <option value="mixed">Mixed Farm</option>
                          </select>
                        </div>
                      </div>

                      <div className="form-group">
                        <label className="form-label">Crops (comma-separated)</label>
                        <input
                          type="text"
                          name="crops"
                          value={form.crops}
                          onChange={handleChange}
                          className="form-input"
                          placeholder="e.g., Maize, Beans, Coffee"
                        />
                      </div>

                      <div className="form-group">
                        <label className="form-label">Description</label>
                        <textarea
                          name="description"
                          value={form.description}
                          onChange={handleChange}
                          className="form-input"
                          rows="3"
                          placeholder="Brief description of your farm..."
                        />
                      </div>

                      {error && (
                        <div className="form-error">
                          <Icon name="error_outline" />
                          {error}
                        </div>
                      )}

                      <div className="modal__footer">
                        <button
                          type="button"
                          className="btn btn--secondary"
                          onClick={() => setIsModalOpen(false)}
                        >
                          Cancel
                        </button>
                        <button type="submit" className="btn btn--primary">
                          Create Farm
                        </button>
                      </div>
                    </form>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </AnimatePresence>
    </div>
  );
};

export default Farms;