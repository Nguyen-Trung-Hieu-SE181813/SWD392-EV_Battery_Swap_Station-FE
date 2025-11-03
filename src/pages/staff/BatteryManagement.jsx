import { useState, useEffect } from 'react';
import { Search, Filter, Battery as BatteryIcon, Zap, AlertCircle, PlusCircle, X, Edit, Eye, ChevronLeft, ChevronRight, Trash2 } from 'lucide-react';
import './BatteryManagement.css';
import BatteryModal from '../../components/BatteryModal';

// màu trạng thái
const statusColors = {
  available: 'status-available',
  swapped_out: 'status-in-use',
  charging: 'status-charging',
  maintenance: 'status-maintenance',
  retired: 'status-damaged',
};

// tên trạng thái nà
const statusLabels = {
  available: 'Available',
  swapped_out: 'Swapped Out',
  charging: 'Charging',
  maintenance: 'Maintenance',
  retired: 'Retired',
};

//  sắp xếp nà
function sortArray(arr, sortBy) {
  const copy = [...arr];
  if (sortBy === 'name') {
    copy.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
  } else if (sortBy === 'status') {
    copy.sort((a, b) => (a.status || '').localeCompare(b.status || ''));
  } else {
    copy.sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
  }
  return copy;
}

// trang quản lý pin nà
const BatteryManagement = () => {
  const [batteries, setBatteries] = useState([]);
  const [filteredBatteries, setFilteredBatteries] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState('created_at');

  // phân trang nà
  const [pagination, setPagination] = useState({
    totalCount: 0,
    pageNumber: 1,
    pageSize: 10,
    totalPages: 0,
    hasPrevious: false,
    hasNext: false,
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedBattery, setSelectedBattery] = useState(null);
  const [modalMode, setModalMode] = useState('view');

  // lọc pin nà
  useEffect(() => {
    filterBatteries();
  }, [batteries, searchTerm, statusFilter, sortBy]);

  // fetch pin nà
  useEffect(() => {
    fetchBatteries(pagination.pageNumber, pagination.pageSize);
  }, [pagination.pageNumber, pagination.pageSize, statusFilter]);

  // đếm trạng thái pin nà
  const getStatusCounts = () => {
    const counts = {
      all: batteries.length,
      available: 0,
      swapped_out: 0,
      charging: 0,
      maintenance: 0,
      retired: 0
    };

    batteries.forEach(bat => {
      if (counts.hasOwnProperty(bat.status)) {
        counts[bat.status]++;
      }
    });

    return counts;
  };

  const statusCounts = getStatusCounts();

  //lấy token tạm 
  const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJuYW1laWQiOiIxMSIsImh0dHA6Ly9zY2hlbWFzLnhtbHNvYXAub3JnL3dzLzIwMDUvMDUvaWRlbnRpdHkvY2xhaW1zL21vYmlsZXBob25lIjoiMDEyMzQ1Njc5OSIsImVtYWlsIjoiYWRtaW5AYmF0dGVyeXN3YXAuY29tIiwidW5pcXVlX25hbWUiOiJTeXN0ZW0gQWRtaW5pc3RyYXRvciIsInJvbGUiOiJhZG1pbiIsIklzQWN0aXZlIjoiVHJ1ZSIsIm5iZiI6MTc2MjE5MTEwNiwiZXhwIjoxNzYyMTk0NzA2LCJpYXQiOjE3NjIxOTExMDYsImlzcyI6Imh0dHBzOi8vYXNwZGVvMTIzLnJ1bmFzcC5uZXQiLCJhdWQiOiJodHRwczovL2FzcGRlbzEyMy5ydW5hc3AubmV0In0.RG2DQWIEBKwHH_scDRky9amHpQoGV8DcteYm1Y-e7SU';

  // fetch pin từ API nà
  const fetchBatteries = async (pageNumber = 1, pageSize = 10) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        pageNumber: pageNumber.toString(),
        pageSize: pageSize.toString(),
      });

      if (statusFilter !== 'all') {
        params.append('status', statusFilter);
      }

      const res = await fetch(`https://aspdeo123.runasp.net/api/BatteryUnits?${params}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        throw new Error(`API Error: ${res.status} ${res.statusText}`);
      }

      const data = await res.json();

      if (!data || !data.items || !Array.isArray(data.items)) {
        console.warn('Invalid data format from API, using mock data');
        return;
      }
      setPagination({
        totalCount: data.totalCount || 0,
        pageNumber: data.pageNumber || 1,
        pageSize: data.pageSize || 10,
        totalPages: data.totalPages || 0,
        hasPrevious: data.hasPrevious || false,
        hasNext: data.hasNext || false,
      });
      const mappedData = data.items.map(item => ({
        id: item.unitId?.toString() || '',
        modelName: item.modelName || '',
        status: mapStatus(item.status),
        modelId: item.modelId,
        manufacturer: item.manufacturer,
        manufactureDate: item.manufactureDate,
        purchaseDate: item.purchaseDate,
        stateOfHealth: item.stateOfHealth,
        currentCharge: item.currentCharge,
        cycleCount: item.cycleCount,
        stationId: item.stationId,
        stationName: item.stationName,
        lastCheckupDate: item.lastCheckupDate,
      }));

      setBatteries(mappedData);
      setFilteredBatteries(mappedData);

      console.log(`Loaded page ${data.pageNumber}/${data.totalPages} (${data.totalCount} total batteries)`);
    } catch (err) {
      console.error('Fetch failed:', err);
      setBatteries([]);
      setFilteredBatteries([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      const filtered = batteries.filter(
        (battery) =>
          (battery.name || '').toLowerCase().includes(q) ||
          (battery.serial_number || '').toLowerCase().includes(q) ||
          (battery.location || '').toLowerCase().includes(q)
      );
      setFilteredBatteries(filtered);
    } else {
      setFilteredBatteries(batteries);
    }
  }, [searchTerm, batteries]);

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= pagination.totalPages) {
      setPagination(prev => ({ ...prev, pageNumber: newPage }));
    }
  };

  const handlePageSizeChange = (e) => {
    const newPageSize = Number(e.target.value);
    setPagination(prev => ({
      ...prev,
      pageSize: newPageSize,
      pageNumber: 1
    }));
  };

  const handleFirstPage = () => handlePageChange(1);
  const handlePrevPage = () => handlePageChange(pagination.pageNumber - 1);
  const handleNextPage = () => handlePageChange(pagination.pageNumber + 1);
  const handleLastPage = () => handlePageChange(pagination.totalPages);

  // Lấy danh sách các trang để hiển thị trong phân trang nà
  const getPageNumbers = () => {
    const pages = [];
    const maxPagesToShow = 5;
    const { pageNumber, totalPages } = pagination;

    if (totalPages <= maxPagesToShow) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      let startPage = Math.max(1, pageNumber - Math.floor(maxPagesToShow / 2));
      let endPage = Math.min(totalPages, startPage + maxPagesToShow - 1);

      if (endPage - startPage < maxPagesToShow - 1) {
        startPage = Math.max(1, endPage - maxPagesToShow + 1);
      }

      for (let i = startPage; i <= endPage; i++) {
        pages.push(i);
      }
    }

    return pages;
  };
  const mapStatus = (apiStatus) => {
    if (!apiStatus) return 'available';

    const statusMap = {
      'available': 'available',
      'swapped_out': 'swapped_out',
      'charging': 'charging',
      'maintenance': 'maintenance',
      'retired': 'retired',
    };

    const normalizedStatus = apiStatus.toLowerCase().replace(/\s+/g, '_');
    return statusMap[normalizedStatus] || 'available';
  };

  // tạo pin nà
  const createBattery = async (batteryData) => {
    try {
      const res = await fetch('https://aspdeo123.runasp.net/api/BatteryUnits', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          modelId: batteryData.modelId || 1,
          stationId: batteryData.stationId || 1,
          status: batteryData.status || 'available',
          currentCharge: batteryData.currentCharge || 100,
          cycleCount: batteryData.cycleCount || 0,
          manufactureDate: batteryData.manufactureDate || new Date().toISOString().split('T')[0],
          purchaseDate: batteryData.purchaseDate || new Date().toISOString().split('T')[0],
          stateOfHealth: batteryData.stateOfHealth || 100,
        }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || `Create failed: ${res.status}`);
      }

      const newBattery = await res.json();
      return newBattery;
    } catch (err) {
      console.error('Create battery failed:', err);
      throw err;
    }
  };

  // update pin nà
  const updateBattery = async (batteryData) => {
    try {
      const res = await fetch(`https://aspdeo123.runasp.net/api/BatteryUnits/${batteryData.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          unitId: parseInt(batteryData.id),
          modelId: batteryData.modelId || 1,
          stationId: batteryData.stationId || 1,
          status: batteryData.status || 'available',
          currentCharge: batteryData.currentCharge || 100,
          cycleCount: batteryData.cycleCount || 0,
          manufactureDate: batteryData.manufactureDate || new Date().toISOString().split('T')[0],
          purchaseDate: batteryData.purchaseDate || new Date().toISOString().split('T')[0],
          stateOfHealth: batteryData.stateOfHealth || 100,
        }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || `Update failed: ${res.status}`);
      }

      const updatedBattery = await res.json();
      return updatedBattery;
    } catch (err) {
      console.error('Update battery failed:', err);
      throw err;
    }
  };

  // save pin nà
  const handleSave = async (batteryData) => {
    try {
      setLoading(true);

      if (modalMode === 'create') {
        await createBattery(batteryData);
        alert('Battery created successfully!');
        if (pagination.pageNumber !== 1) {
          setPagination(prev => ({ ...prev, pageNumber: 1 }));
        } else {
          fetchBatteries(1, pagination.pageSize);
        }
      } else {
        await updateBattery(batteryData);
        alert('Battery updated successfully!');
        fetchBatteries(pagination.pageNumber, pagination.pageSize);
      }
      handleCloseModal();
    } catch (err) {
      alert(`Failed to ${modalMode === 'create' ? 'create' : 'update'} battery: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  // xóa pin nà
  const deleteBattery = async (batteryId) => {
    try {
      const res = await fetch(`https://aspdeo123.runasp.net/api/BatteryUnits/${batteryId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.message || `Delete failed: ${res.status}`);
      }

      return true;
    } catch (err) {
      console.error('Delete battery failed:', err);
      throw err;
    }
  };

  // xóa pin confirm message
  const handleDelete = async (battery) => {
    const confirmMessage = `Are you sure you want to delete battery "${battery.modelName}"?\n\n` +
      `Serial: UNIT-${battery.id}\n` +
      `Manufacturer: ${battery.manufacturer}\n` +
      `Status: ${statusLabels[battery.status]}\n\n` +
      `This action cannot be undone.`;

    if (!confirm(confirmMessage)) {
      return;
    }

    try {
      setLoading(true);
      await deleteBattery(battery.id);

      alert('Battery deleted successfully!');

      const isLastItemOnPage = filteredBatteries.length === 1 && pagination.pageNumber > 1;

      if (isLastItemOnPage) {
        setPagination(prev => ({ ...prev, pageNumber: prev.pageNumber - 1 }));
      } else {
        fetchBatteries(pagination.pageNumber, pagination.pageSize);
      }
    } catch (err) {
      alert(`Failed to delete battery: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  // lọc pin nà
  const filterBatteries = () => {
    let filtered = [...batteries];

    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (battery) =>
          (battery.name || '').toLowerCase().includes(q) ||
          (battery.serial_number || '').toLowerCase().includes(q) ||
          (battery.location || '').toLowerCase().includes(q)
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter((battery) => battery.status === statusFilter);
    }

    filtered = sortArray(filtered, sortBy);
    setFilteredBatteries(filtered);
  };

  // icon trạng thái nà
  const getStatusIcon = (status) => {
    switch (status) {
      case 'available':
        return <BatteryIcon size={18} />;
      case 'charging':
        return <Zap size={18} />;
      case 'retired':
        return <AlertCircle size={18} />;
      case 'swapped_out':
        return <BatteryIcon size={18} />;
      default:
        return <BatteryIcon size={18} />;
    }
  };

  const clearSearch = () => setSearchTerm('');

  if (loading) {
    return (
      <div className="container loading-container">
        <div className="content-wrapper">
          <div className="loading-header">
            <h1>Battery Management</h1>
          </div>
          <div className="loading-text">Loading batteries...</div>
        </div>
      </div>
    );
  }

  const handleView = (battery) => {
    setSelectedBattery(battery);
    setModalMode('view');
    setModalOpen(true);
  };

  const handleEdit = (battery) => {
    setSelectedBattery(battery);
    setModalMode('edit');
    setModalOpen(true);
  };

  const handleCreate = () => {
    setSelectedBattery(null);
    setModalMode('create');
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedBattery(null);
  };

  return (
    <div className="container">
      <div className="content-wrapper">
        <header className="page-header">
          <div className="header-title">
            <h1>Battery Management</h1>
            <p>Monitor and manage battery inventory</p>
          </div>

          <div className="header-actions">
            <button className="btn btn-primary" onClick={handleCreate}>
              <PlusCircle size={20} />
              <span>Add Battery</span>
            </button>
          </div>
        </header>

        <div className="status-cards-grid">
          {[
            { key: 'all', label: 'All', colorClass: 'status-card-all' },
            { key: 'available', label: 'Available', colorClass: 'status-card-available' },
            { key: 'swapped_out', label: 'Swapped out', colorClass: 'status-card-in-use' },
            { key: 'charging', label: 'Charging', colorClass: 'status-card-charging' },
            { key: 'maintenance', label: 'Maintenance', colorClass: 'status-card-maintenance' },
            { key: 'retired', label: 'Retired', colorClass: 'status-card-damaged' },
          ].map((item) => (
            <div
              key={item.key}
              className={`status-summary-card ${item.colorClass}`}
            >
              <div className="status-card-content">
                <div className="status-count">{statusCounts[item.key]}</div>
                <div className="status-label">{item.label}</div>
              </div>
            </div>
          ))}
        </div>


        <section className="filter-section">
          <div className="filter-controls">
            <div className="search-box">
              <Search size={20} className="search-icon" />
              <input
                type="text"

                placeholder="Search name, serial, location..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              {searchTerm && (
                <button className="clear-btn" onClick={clearSearch}>
                  <X size={16} />
                </button>
              )}
            </div>

            <div className="filter-group">
              <div className="status-filter">
                <Filter size={20} />
                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                  <option value="all">All Status</option>
                  <option value="available">Available</option>
                  <option value="swapped_out">Swapped Out</option>
                  <option value="charging">Charging</option>
                  <option value="maintenance">Maintenance</option>
                  <option value="retired">Retired</option>
                </select>
              </div>

              <div className="stats">
                <div className="stat-item">
                  <span className="stat-label">Total</span>
                  <span className="stat-value">{batteries.length}</span>
                </div>
                <div className="stat-item">
                  <span className="stat-label">Filtered</span>
                  <span className="stat-value">{filteredBatteries.length}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="table-container">
          {loading ? (
            <div className="loading-state">
              <div className="spinner"></div>
              <p>Loading batteries...</p>
            </div>
          ) : filteredBatteries.length === 0 ? (
            <div className="empty-state ">
              <BatteryIcon size={80} />
              <h3>No batteries found</h3>
              <p>Try adjusting search or filters, or add a new battery.</p>
              <button className="btn btn-primary " onClick={handleCreate}>
                <PlusCircle size={18} /> Add Battery
              </button>
            </div>
          ) : (
            <>
              <table className="battery-table">
                <thead>
                  <tr>
                    <th>Model name</th>
                    <th>Manufacture Date</th>
                    <th>State of Health</th>
                    <th>Current charge</th>
                    <th>Status</th>
                    <th>Station name</th>
                    <th>Last Checked</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBatteries.map((battery) => (
                    <tr key={battery.id}>
                      <td>
                        <div className="cell-name">
                          <strong>{battery.modelName || 'Unnamed'}</strong>
                          {battery.manufacturer && <small>{battery.manufacturer}</small>}
                        </div>
                      </td>
                      <td>{battery.manufactureDate ? new Date(battery.manufactureDate).toLocaleString() : 'N/A'}</td>

                      <td style={{ textAlign: 'center' }}>{battery.stateOfHealth ? `${battery.stateOfHealth}%` : 'N/A'}</td>
                      <td style={{ textAlign: 'center' }}>{battery.currentCharge ? `${battery.currentCharge}%` : 'N/A'}</td>

                      <td>
                        <div className={`status-badge ${statusColors[battery.status]}`}>
                          {getStatusIcon(battery.status)}
                          <span>{statusLabels[battery.status] || 'Unknown'}</span>
                        </div>
                      </td>
                      <td>{battery.stationName || 'N/A'}</td>
                      <td>{battery.lastCheckupDate ? new Date(battery.lastCheckupDate).toLocaleString() : 'N/A'}</td>
                      <td>
                        <div className="table-actions">
                          <button
                            className="action-btn view-btn"
                            title="View details"
                            onClick={() => handleView(battery)}
                          >
                            <Eye size={16} />
                          </button>
                          <button
                            className="action-btn edit-btn"
                            title="Edit battery"
                            onClick={() => handleEdit(battery)}
                          >
                            <Edit size={16} />
                          </button>
                          <button
                            className="action-btn delete-btn"
                            title="Delete battery"
                            onClick={() => handleDelete(battery)}
                            disabled={loading}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {/* Pagination Controls */}
              <div className="pagination-container">
                <div className="pagination-info">
                  <span>
                    Showing {((pagination.pageNumber - 1) * pagination.pageSize) + 1} to{' '}
                    {Math.min(pagination.pageNumber * pagination.pageSize, pagination.totalCount)} of{' '}
                    {pagination.totalCount} batteries
                  </span>
                  <div className="page-size-selector">
                    <label>Items per page:</label>
                    <select value={pagination.pageSize} onChange={handlePageSizeChange}>
                      <option value="5">5</option>
                      <option value="10">10</option>
                      <option value="20">20</option>
                      <option value="50">50</option>
                      <option value="100">100</option>
                    </select>
                  </div>
                </div>

                <div className="pagination-controls">
                  <button
                    className="page-btn"
                    onClick={handleFirstPage}
                    disabled={!pagination.hasPrevious}
                    title="First page"
                  >
                    «
                  </button>

                  <button
                    className="page-btn"
                    onClick={handlePrevPage}
                    disabled={!pagination.hasPrevious}
                    title="Previous page"
                  >
                    <ChevronLeft size={16} />
                  </button>

                  {getPageNumbers().map(pageNum => (
                    <button
                      key={pageNum}
                      className={`page-btn ${pageNum === pagination.pageNumber ? 'active' : ''}`}
                      onClick={() => handlePageChange(pageNum)}
                    >
                      {pageNum}
                    </button>
                  ))}

                  <button
                    className="page-btn"
                    onClick={handleNextPage}
                    disabled={!pagination.hasNext}
                    title="Next page"
                  >
                    <ChevronRight size={16} />
                  </button>

                  <button
                    className="page-btn"
                    onClick={handleLastPage}
                    disabled={!pagination.hasNext}
                    title="Last page"
                  >
                    »
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
      <BatteryModal
        isOpen={modalOpen}
        onClose={handleCloseModal}
        battery={selectedBattery}
        mode={modalMode}
        onSave={handleSave}
      />
    </div>
  );
}

export default BatteryManagement;