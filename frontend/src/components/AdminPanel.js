import React, { useState, useEffect } from 'react';
import axios from 'axios';

const AdminPanel = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loginData, setLoginData] = useState({ username: '', password: '' });
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadStatus, setUploadStatus] = useState('');
  const [loginError, setLoginError] = useState('');
  const [feedback, setFeedback] = useState([]);
  const [images, setImages] = useState([]);
  const [imageStatus, setImageStatus] = useState('');

  // Check if user is already authenticated on component mount
  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (token) {
      // Verify token is still valid
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      setIsAuthenticated(true);
      fetchFeedback();
      fetchImages();
    }
  }, []);

  const fetchFeedback = async () => {
    try {
      const response = await axios.get('/admin/feedback');
      setFeedback(response.data);
    } catch (error) {
      console.error('Error fetching feedback:', error);
      if (error.response?.status === 401 || error.response?.status === 403) {
        handleLogout();
      }
    }
  };

  const fetchImages = async () => {
    try {
      const response = await axios.get('/api/images');
      setImages(response.data || []);
    } catch (error) {
      console.error('Error fetching images:', error);
      if (error.response?.status === 401 || error.response?.status === 403) {
        handleLogout();
      }
    }
  };


  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post('/admin/login', loginData);
      const { token } = response.data;
      
      localStorage.setItem('adminToken', token);
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      
      setIsAuthenticated(true);
      setLoginError('');
      setLoginData({ username: '', password: '' });
      fetchFeedback();
      fetchImages();
    } catch (error) {
      setLoginError(error.response?.data?.error || 'Login failed');
      setTimeout(() => setLoginError(''), 3000);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    delete axios.defaults.headers.common['Authorization'];
    setIsAuthenticated(false);
    setUploadStatus('');
    setFeedback([]);
    setImages([]);
    setImageStatus('');
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
      if (validTypes.includes(file.type)) {
        setSelectedFile(file);
        setUploadStatus('');
      } else {
        setUploadStatus('Please select a valid image file (JPEG, PNG, GIF, WebP)');
        setSelectedFile(null);
      }
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    
    if (!selectedFile) {
      setUploadStatus('Please select an image file');
      return;
    }

    const formData = new FormData();
    formData.append('image', selectedFile);

    try {
      setUploadStatus('Uploading...');
      await axios.post('/admin/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      setUploadStatus('Image uploaded successfully!');
      setSelectedFile(null);
      
      // Reset file input
      const fileInput = document.getElementById('imageFile');
      if (fileInput) {
        fileInput.value = '';
      }
      
      // Refresh images list after upload
      fetchImages();

      setTimeout(() => setUploadStatus(''), 3000);
    } catch (error) {
      if (error.response?.status === 401 || error.response?.status === 403) {
        handleLogout();
        setUploadStatus('Session expired. Please login again.');
      } else {
        setUploadStatus(error.response?.data?.error || 'Upload failed');
      }
      setTimeout(() => setUploadStatus(''), 3000);
    }
  };

  const handleDeleteImage = async (img) => {
    const confirm = window.confirm('Are you sure you want to delete this image?');
    if (!confirm) return;

    try {
      setImageStatus('Deleting...');
      const token = localStorage.getItem('adminToken');
      await axios.delete(`/admin/images/${img.id}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      setImages((prev) => prev.filter((i) => i.id !== img.id));
      setImageStatus('Image deleted successfully!');
      setTimeout(() => setImageStatus(''), 3000);
    } catch (error) {
      if (error.response?.status === 401 || error.response?.status === 403) {
        handleLogout();
        setImageStatus('Session expired. Please login again.');
      } else {
        const msg = error.response?.data?.error || error.message || 'Delete failed';
        setImageStatus(msg);
      }
      setTimeout(() => setImageStatus(''), 3000);
    }
  };


  return (
    <div>
      {/* Motion Background */}
      <div className="motion-background"></div>

      <div className="admin-container">
        <div className="admin-panel">
          {!isAuthenticated ? (
            <>
              <h2>Admin Login</h2>
              {loginError && (
                <div className="error-message">
                  {loginError}
                </div>
              )}
              <form onSubmit={handleLogin} className="login-form">
                <div className="form-group">
                  <label htmlFor="username">Username</label>
                  <input
                    type="text"
                    id="username"
                    value={loginData.username}
                    onChange={(e) => setLoginData({...loginData, username: e.target.value})}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="password">Password</label>
                  <input
                    type="password"
                    id="password"
                    value={loginData.password}
                    onChange={(e) => setLoginData({...loginData, password: e.target.value})}
                    required
                  />
                </div>
                <button type="submit" className="admin-btn">
                  Login
                </button>
              </form>
              <div style={{ marginTop: '2rem', padding: '1rem', background: 'rgba(255,255,255,0.1)', borderRadius: '10px' }}>
                <p style={{ margin: 0, fontSize: '0.9rem', color: '#666' }}>
                  <strong>Default credentials:</strong><br />
                  Username: admin<br />
                  Password: admin123
                </p>
              </div>
            </>
          ) : (
            <>
              <h2>Upload Images</h2>
              <button onClick={handleLogout} className="admin-btn logout-btn">
                Logout
              </button>
              
              {uploadStatus && (
                <div className={uploadStatus.includes('success') ? 'success-message' : 'error-message'}>
                  {uploadStatus}
                </div>
              )}

              <form onSubmit={handleUpload} className="upload-form">
                <div className="form-group">
                  <label htmlFor="imageFile">Select Image</label>
                  <input
                    type="file"
                    id="imageFile"
                    accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
                    onChange={handleFileSelect}
                    required
                  />
                  {selectedFile && (
                    <p style={{ marginTop: '0.5rem', fontSize: '0.9rem', color: '#666' }}>
                      Selected: {selectedFile.name} ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
                    </p>
                  )}
                </div>
                <button 
                  type="submit" 
                  className="admin-btn"
                  disabled={!selectedFile || uploadStatus === 'Uploading...'}
                >
                  {uploadStatus === 'Uploading...' ? 'Uploading...' : 'Upload Image'}
                </button>
              </form>

              <div style={{ marginTop: '2rem', padding: '1rem', background: 'rgba(255,255,255,0.1)', borderRadius: '10px' }}>
                <h4 style={{ margin: '0 0 1rem 0', color: '#333' }}>Upload Guidelines:</h4>
                <ul style={{ margin: 0, paddingLeft: '1.5rem', fontSize: '0.9rem', color: '#666' }}>
                  <li>Supported formats: JPEG, PNG, GIF, WebP</li>
                  <li>Maximum file size: 10MB</li>
                  <li>Images will be displayed in the gallery immediately after upload</li>
                  <li>Use high-quality images for best results</li>
                </ul>
              </div>

              {/* Manage Images Section */}
              <div style={{ marginTop: '2rem', padding: '1rem', background: 'rgba(255,255,255,0.1)', borderRadius: '10px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                  <h4 style={{ margin: 0, color: '#333' }}>Manage Images</h4>
                  <button 
                    onClick={fetchImages}
                    style={{
                      padding: '0.5rem 1rem',
                      background: '#007bff',
                      color: 'white',
                      border: 'none',
                      borderRadius: '5px',
                      fontSize: '0.8rem',
                      cursor: 'pointer'
                    }}
                    onMouseOver={(e) => e.target.style.background = '#0056b3'}
                    onMouseOut={(e) => e.target.style.background = '#007bff'}
                  >
                    Refresh Images
                  </button>
                </div>

                {imageStatus && (
                  <div className={imageStatus.includes('success') ? 'success-message' : 'error-message'}>
                    {imageStatus}
                  </div>
                )}

                {images.length > 0 ? (
                  <div style={{ 
                    display: 'grid', 
                    gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', 
                    gap: '12px'
                  }}>
                    {images.map((img) => (
                      <div key={img.id} style={{ 
                        border: '1px solid rgba(0,0,0,0.1)', 
                        borderRadius: '8px', 
                        overflow: 'hidden', 
                        background: '#fff'
                      }}>
                        <img 
                          src={`http://localhost:5000${img.filePath}`} 
                          alt={img.fileName || 'uploaded'} 
                          style={{ width: '100%', height: '120px', objectFit: 'cover', display: 'block' }} 
                          loading="lazy"
                        />
                        <div style={{ 
                          display: 'flex', 
                          justifyContent: 'space-between', 
                          alignItems: 'center', 
                          padding: '6px 8px', 
                          background: 'rgba(0,0,0,0.03)'
                        }}>
                          <small style={{ 
                            color: '#555', 
                            overflow: 'hidden', 
                            textOverflow: 'ellipsis', 
                            whiteSpace: 'nowrap', 
                            maxWidth: '70%'
                          }}>
                            {img.fileName || (img.filePath && img.filePath.split('/').pop())}
                          </small>
                          <button 
                            onClick={() => handleDeleteImage(img)} 
                            className="admin-btn" 
                            style={{ background: '#dc3545', padding: '0.35rem 0.6rem', fontSize: '0.8rem' }}
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p style={{ margin: 0, color: '#666', fontSize: '0.9rem', fontStyle: 'italic' }}>
                    No images uploaded yet.
                  </p>
                )}
              </div>


              {/* Latest Feedback Section */}
              <div style={{ marginTop: '2rem', padding: '1rem', background: 'rgba(255,255,255,0.1)', borderRadius: '10px' }}>
                <h4 style={{ margin: '0 0 1rem 0', color: '#333' }}>Latest Feedback (Last 5)</h4>
                {feedback.length > 0 ? (
                  <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                    {feedback.map((item, index) => (
                      <div key={item.id} style={{ 
                        marginBottom: '1rem', 
                        padding: '1rem', 
                        background: 'rgba(255,255,255,0.8)', 
                        borderRadius: '8px',
                        border: '1px solid rgba(0,0,0,0.1)'
                      }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                          <strong style={{ color: '#333', fontSize: '0.9rem' }}>{item.email}</strong>
                          <span style={{ color: '#666', fontSize: '0.8rem' }}>
                            {new Date(item.createdAt).toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </span>
                        </div>
                        <p style={{ 
                          margin: 0, 
                          color: '#555', 
                          fontSize: '0.85rem',
                          lineHeight: '1.4',
                          wordWrap: 'break-word'
                        }}>
                          {item.message}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p style={{ margin: 0, color: '#666', fontSize: '0.9rem', fontStyle: 'italic' }}>
                    No feedback received yet.
                  </p>
                )}
                <button 
                  onClick={fetchFeedback}
                  style={{
                    marginTop: '1rem',
                    padding: '0.5rem 1rem',
                    background: '#007bff',
                    color: 'white',
                    border: 'none',
                    borderRadius: '5px',
                    fontSize: '0.8rem',
                    cursor: 'pointer',
                    transition: 'background 0.3s ease'
                  }}
                  onMouseOver={(e) => e.target.style.background = '#0056b3'}
                  onMouseOut={(e) => e.target.style.background = '#007bff'}
                >
                  Refresh Feedback
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;
