import { useState, useEffect } from 'react';
import { Row, Col, Table, Badge, Button, Form, InputGroup, Spinner, Modal } from 'react-bootstrap';
import { FiSearch, FiEye, FiEdit, FiTrash2, FiUserPlus, FiUserCheck, FiUserX } from 'react-icons/fi';
import '../css/Admin.css';
import { API_ADMIN_URL } from '../Data/API';
import { useAuth } from '../Data/AuthContext';

const UserContent = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRole, setSelectedRole] = useState('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
    dateOfBirth: '',
    role: 'USER',
    enabled: true
  });
  const { token } = useAuth();
  const usersPerPage = 10;

  // 🔹 Fetch users from backend
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        const response = await fetch(`${API_ADMIN_URL}/all-users`, {
          headers: {
            "Authorization": `Bearer ${token}`
          }
        });
        if (!response.ok) throw new Error("Failed to fetch users");
        const data = await response.json();

        console.log("Fetched users:", data);
        setUsers(data.data || []);
      } catch (err) {
        console.error("Error fetching users:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  // 🔹 Create user
  const handleCreateUser = async () => {
    try {
      const response = await fetch(`${API_ADMIN_URL}/user`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      if (!response.ok) throw new Error("Failed to create user");
      const data = await response.json();

      setUsers(prev => [...prev, data.data]);
      setShowCreateModal(false);
      resetForm();
      alert("User created successfully!");
    } catch (err) {
      console.error("Create user failed:", err);
      alert("Failed to create user");
    }
  };

  // 🔹 Update user
  const handleUpdateUser = async () => {
    try {
      const response = await fetch(`${API_ADMIN_URL}/user`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ ...formData, id: selectedUser.id })
      });

      if (!response.ok) throw new Error("Failed to update user");

      setUsers(prev => prev.map(user =>
        user.id === selectedUser.id ? { ...user, ...formData } : user
      ));
      setShowEditModal(false);
      setSelectedUser(null);
      resetForm();
      alert("User updated successfully!");
    } catch (err) {
      console.error("Update user failed:", err);
      alert("Failed to update user");
    }
  };

  // 🔹 Enable user
  const handleEnableUser = async (userId) => {
    try {
      const response = await fetch(`${API_ADMIN_URL}/user/${userId}/enable`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) throw new Error("Failed to enable user");

      setUsers(prev => prev.map(user =>
        user.id === userId ? { ...user, enabled: true } : user
      ));
      alert("User enabled successfully!");
    } catch (err) {
      console.error("Enable user failed:", err);
      alert("Failed to enable user");
    }
  };

  // 🔹 Disable user
  const handleDisableUser = async (userId) => {
    const user = users.find(u => u.id === userId);
    if (user.role === 'ADMIN') {
      alert("Cannot disable an admin user.");
      return;
    }
    if (!window.confirm("Are you sure you want to disable this user?")) return;

    try {
      const response = await fetch(`${API_ADMIN_URL}/user/${userId}/disable`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) throw new Error("Failed to disable user");

      setUsers(prev => prev.map(user =>
        user.id === userId ? { ...user, enabled: false } : user
      ));
      alert("User disabled successfully!");
    } catch (err) {
      console.error("Disable user failed:", err);
      alert("Failed to disable user");
    }
  };

  // 🔹 Delete user
  const handleDelete = async (userId) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    try {
      const res = await fetch(`${API_ADMIN_URL}/user/${userId}`, {
        method: "DELETE",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });
      if (!res.ok) throw new Error("Failed to delete user");
      setUsers(prev => prev.filter(u => u.id !== userId));
      alert("User deleted successfully!");
    } catch (err) {
      console.error("Delete failed:", err);
      alert("Failed to delete user");
    }
  };

  // 🔹 View user details
  const handleViewUser = async (userId) => {
    try {
      const response = await fetch(`${API_ADMIN_URL}/user/${userId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) throw new Error("Failed to fetch user details");
      const data = await response.json();

      console.log('User details:', data.data);
      // Here you could navigate to a detailed view or show a modal with user details
      alert(`User Details:\nName: ${data.data.firstName} ${data.data.lastName}\nEmail: ${data.data.email}\nRole: ${data.data.role}`);
    } catch (err) {
      console.error("View user failed:", err);
      alert("Failed to fetch user details");
    }
  };

  // 🔹 Helper functions
  const resetForm = () => {
    setFormData({
      firstName: '',
      lastName: '',
      email: '',
      phoneNumber: '',
      dateOfBirth: '',
      role: 'USER',
      enabled: true
    });
  };

  const openEditModal = (user) => {
    setSelectedUser(user);
    setFormData({
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      phoneNumber: user.phoneNumber,
      dateOfBirth: user.dateOfBirth ? user.dateOfBirth.split('T')[0] : '',
      role: user.role,
      enabled: user.enabled
    });
    setShowEditModal(true);
  };

  const handleFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  // 🔹 Filtering
  const filteredUsers = users.filter(user => {
    const matchesSearch = searchTerm === '' ||
      user.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesRole = selectedRole === 'ALL' || user.role === selectedRole;

    return matchesSearch && matchesRole;
  });

  const indexOfLastUser = currentPage * usersPerPage;
  const indexOfFirstUser = indexOfLastUser - usersPerPage;
  const currentUsers = filteredUsers.slice(indexOfFirstUser, indexOfLastUser);
  const totalPages = Math.ceil(filteredUsers.length / usersPerPage);

  useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(totalPages);
    } else if (totalPages === 0) {
      setCurrentPage(1);
    }
  }, [filteredUsers, currentPage, totalPages]);

  const handleRowClick = (user) => {
    console.log('Navigate to user detail with data:', user);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getRoleBadgeVariant = (role) => {
    switch (role) {
      case 'ADMIN': return 'danger';
      case 'MODERATOR': return 'warning';
      case 'USER': return 'primary';
      default: return 'secondary';
    }
  };

  return (
    <div>
      <div className="dashboard-header bg-white border-bottom p-3 mb-4">
        <div className="row align-items-center">
          <div className="col">
            <h2 className="mb-0">User Management</h2>
            <p className="text-muted mb-0">Manage and monitor user accounts</p>
          </div>
          <div className="col-auto">
            <div className="d-flex align-items-center gap-3">
              <button className="btn btn-outline-secondary btn-sm">
                Export to CSV
              </button>
              <button
                className="btn btn-primary btn-sm"
                onClick={() => setShowCreateModal(true)}
              >
                <FiUserPlus className="me-1" />
                Add New User
              </button>
            </div>
          </div>
        </div>
      </div>

      <Row className="mb-4">
        <Col md={6}>
          <InputGroup>
            <InputGroup.Text>
              <FiSearch size={16} />
            </InputGroup.Text>
            <Form.Control
              type="text"
              placeholder="Search users by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </InputGroup>
        </Col>
        <Col md={3}>
          <Form.Select
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value)}
          >
            <option value="ALL">All Roles</option>
            <option value="ADMIN">Admin</option>
            <option value="MODERATOR">Moderator</option>
            <option value="USER">User</option>
          </Form.Select>
        </Col>
      </Row>

      {loading ? (
        <div className="text-center py-5">
          <Spinner animation="border" variant="primary" />
          <p className="mt-3">Loading users...</p>
        </div>
      ) : (
        <div className="users-table-container bg-white rounded shadow-sm">
          <div className="table-header p-3 border-bottom">
            <h5 className="mb-0">Users ({filteredUsers.length})</h5>
          </div>

          <Table responsive hover className="mb-0">
            <thead className="table-light">
              <tr>
                <th>User</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Role</th>
                <th>Status</th>
                <th>Date of Birth</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {currentUsers.map((user) => (
                <tr
                  key={user.id}
                  onClick={() => handleRowClick(user)}
                  className="user-row clickable-row"
                >
                  <td>
                    <div className="d-flex align-items-center">
                      <img
                        src={user.profilePicture || "https://storage.googleapis.com/padelo-avatar/avatar.jpg"}
                        alt={`${user.firstName} ${user.lastName}`}
                        className="table-avatar rounded-circle me-3"
                      />
                      <div>
                        <div className="fw-medium user-name">{user.firstName} {user.lastName}</div>
                        <small className="text-muted user-id">ID: {user.id}</small>
                      </div>
                    </div>
                  </td>
                  <td>{user.email}</td>
                  <td>{user.phoneNumber}</td>
                  <td>
                    <Badge bg={getRoleBadgeVariant(user.role)} className="role-badge">
                      {user.role}
                    </Badge>
                  </td>
                  <td>
                    <Badge bg={user.enabled ? 'success' : 'secondary'} className="status-badge">
                      {user.enabled ? 'Active' : 'Inactive'}
                    </Badge>
                  </td>
                  <td>{formatDate(user.dateOfBirth)}</td>
                  <td>
                    <div className="action-buttons d-flex gap-1">
                      <Button
                        variant="outline-primary"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleViewUser(user.id);
                        }}
                        title="View Details"
                      >
                        <FiEye size={14} />
                      </Button>
                      <Button
                        variant="outline-warning"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          openEditModal(user);
                        }}
                        title="Edit User"
                      >
                        <FiEdit size={14} />
                      </Button>
                      {user.enabled ? (
                        <Button
                          variant="outline-secondary"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDisableUser(user.id);
                          }}
                          title="Disable User"
                          disabled={user.role === 'ADMIN'}
                        >
                          <FiUserX size={14} />
                        </Button>
                      ) : (
                        <Button
                          variant="outline-success"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEnableUser(user.id);
                          }}
                          title="Enable User"
                        >
                          <FiUserCheck size={14} />
                        </Button>
                      )}
                      <Button
                        variant="outline-danger"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(user.id);
                        }}
                        title="Delete User"
                      >
                        <FiTrash2 size={14} />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>

          {filteredUsers.length === 0 && (
            <div className="no-users-message text-center py-5">
              <p className="text-muted mb-0">No users found matching your criteria.</p>
            </div>
          )}

          {filteredUsers.length > 0 && (
            <div className="pagination-container">
              <div className="pagination-info">
                Showing <strong>{(currentPage - 1) * usersPerPage + 1}-{Math.min(currentPage * usersPerPage, filteredUsers.length)}</strong> of <strong>{filteredUsers.length}</strong> users
              </div>
              <ul className="custom-pagination">
                <li className={`page-item page-prev ${currentPage === 1 ? 'disabled' : ''}`}>
                  <a className="page-link" onClick={() => currentPage > 1 && setCurrentPage(p => p - 1)} href="#"></a>
                </li>
                {Array.from({ length: totalPages }).map((_, idx) => (
                  <li key={idx + 1} className={`page-item ${idx + 1 === currentPage ? 'active' : ''}`}>
                    <a className="page-link" onClick={() => setCurrentPage(idx + 1)} href="#">{idx + 1}</a>
                  </li>
                ))}
                <li className={`page-item page-next ${currentPage === totalPages ? 'disabled' : ''}`}>
                  <a className="page-link" onClick={() => currentPage < totalPages && setCurrentPage(p => p + 1)} href="#"></a>
                </li>
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Create User Modal */}
      <Modal show={showCreateModal} onHide={() => setShowCreateModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Create New User</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>First Name</Form.Label>
                  <Form.Control
                    type="text"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleFormChange}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Last Name</Form.Label>
                  <Form.Control
                    type="text"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleFormChange}
                    required
                  />
                </Form.Group>
              </Col>
            </Row>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Email</Form.Label>
                  <Form.Control
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleFormChange}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Phone Number</Form.Label>
                  <Form.Control
                    type="tel"
                    name="phoneNumber"
                    value={formData.phoneNumber}
                    onChange={handleFormChange}
                  />
                </Form.Group>
              </Col>
            </Row>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Date of Birth</Form.Label>
                  <Form.Control
                    type="date"
                    name="dateOfBirth"
                    value={formData.dateOfBirth}
                    onChange={handleFormChange}
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Role</Form.Label>
                  <Form.Select
                    name="role"
                    value={formData.role}
                    onChange={handleFormChange}
                  >
                    <option value="USER">User</option>
                    <option value="MODERATOR">Moderator</option>
                    <option value="ADMIN">Admin</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
            <Form.Group className="mb-3">
              <Form.Check
                type="checkbox"
                name="enabled"
                label="Enable user account"
                checked={formData.enabled}
                onChange={handleFormChange}
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer className="ad-modal-footer">
          <Button variant="secondary" onClick={() => setShowCreateModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleCreateUser}>
            Create User
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Edit User Modal */}
      <Modal show={showEditModal} onHide={() => setShowEditModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Edit User</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>First Name</Form.Label>
                  <Form.Control
                    type="text"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleFormChange}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Last Name</Form.Label>
                  <Form.Control
                    type="text"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleFormChange}
                    required
                  />
                </Form.Group>
              </Col>
            </Row>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Email</Form.Label>
                  <Form.Control
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleFormChange}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Phone Number</Form.Label>
                  <Form.Control
                    type="tel"
                    name="phoneNumber"
                    value={formData.phoneNumber}
                    onChange={handleFormChange}
                  />
                </Form.Group>
              </Col>
            </Row>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Date of Birth</Form.Label>
                  <Form.Control
                    type="date"
                    name="dateOfBirth"
                    value={formData.dateOfBirth}
                    onChange={handleFormChange}
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Role</Form.Label>
                  <Form.Select
                    name="role"
                    value={formData.role}
                    onChange={handleFormChange}
                  >
                    <option value="USER">User</option>
                    <option value="MODERATOR">Moderator</option>
                    <option value="ADMIN">Admin</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
            <Form.Group className="mb-3">
              <Form.Check
                type="checkbox"
                name="enabled"
                label="Enable user account"
                checked={formData.enabled}
                onChange={handleFormChange}
                disabled={selectedUser && selectedUser.role === 'ADMIN'}
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowEditModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleUpdateUser}>
            Update User
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default UserContent;