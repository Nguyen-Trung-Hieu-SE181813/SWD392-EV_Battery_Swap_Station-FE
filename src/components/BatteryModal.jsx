import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import Button from './button/Button';
import Input from './input/Input';
import Select from './select/Select';
import './BatteryModal.css';

const BatteryModal = ({ isOpen, onClose, battery, mode, onSave }) => {

  const [formData, setFormData] = useState({
    modelId: '',
    stationId: '',
    status: 'available',
    currentCharge: 0,
    cycleCount: 0,
    manufactureDate: '',
    purchaseDate: '',
    stateOfHealth: 0,
    lastCheckupDate: '',
    manufacturer: '',
  });

  const [batteryModels, setBatteryModels] = useState([]);
  const [stations, setStations] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);


  useEffect(() => {
    if (isOpen) {
      fetchBatteryModels();
      fetchStations();
    }
  }, [isOpen]);

  useEffect(() => {
    if (mode === 'create') {
      setFormData({
        modelId: '',
        stationId: '',
        status: 'available',
        currentCharge: 0,
        cycleCount: 0,
        manufactureDate: new Date().toISOString().split('T')[0],
        purchaseDate: new Date().toISOString().split('T')[0],
        stateOfHealth: 0,
        lastCheckupDate: new Date().toISOString().split('T')[0],
        manufacturer: '',
      });
      setErrors({});
    } else if (battery) {
      setFormData({
        modelId: battery.modelId || '',
        stationId: battery.stationId || '',
        status: battery.status || 'available',
        currentCharge: battery.currentCharge || 0,
        cycleCount: battery.cycleCount || 0,
        manufactureDate: battery.manufactureDate ? battery.manufactureDate.split('T')[0] : '',
        purchaseDate: battery.purchaseDate ? battery.purchaseDate.split('T')[0] : '',
        stateOfHealth: battery.stateOfHealth || 0,
        lastCheckupDate: battery.lastCheckupDate ? battery.lastCheckupDate.split('T')[0] : '',
        manufacturer: battery.manufacturer || '',
      });
      setErrors({});
    }
  }, [battery, mode]);

  //token tạm nà
  const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJuYW1laWQiOiIxMSIsImh0dHA6Ly9zY2hlbWFzLnhtbHNvYXAub3JnL3dzLzIwMDUvMDUvaWRlbnRpdHkvY2xhaW1zL21vYmlsZXBob25lIjoiMDEyMzQ1Njc5OSIsImVtYWlsIjoiYWRtaW5AYmF0dGVyeXN3YXAuY29tIiwidW5pcXVlX25hbWUiOiJTeXN0ZW0gQWRtaW5pc3RyYXRvciIsInJvbGUiOiJhZG1pbiIsIklzQWN0aXZlIjoiVHJ1ZSIsIm5iZiI6MTc2MjE5MTEwNiwiZXhwIjoxNzYyMTk0NzA2LCJpYXQiOjE3NjIxOTExMDYsImlzcyI6Imh0dHBzOi8vYXNwZGVvMTIzLnJ1bmFzcC5uZXQiLCJhdWQiOiJodHRwczovL2FzcGRlbzEyMy5ydW5hc3AubmV0In0.RG2DQWIEBKwHH_scDRky9amHpQoGV8DcteYm1Y-e7SU';

  //fetch model nà
  const fetchBatteryModels = async () => {
    try {
      const res = await fetch('https://aspdeo123.runasp.net/api/BatteryModels', {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
      });

      if (!res.ok) throw new Error('Failed to fetch battery models');

      const data = await res.json();

      const models = (data.items || data || []).map(model => ({
        value: model.modelId,
        label: `${model.modelName} - ${model.manufacturer} (${model.capacityKwh}kWh, ${model.voltage}V)`,
        data: model
      }));

      setBatteryModels(models);
    } catch (err) {
      console.error('Fetch battery models failed:', err);
      setBatteryModels([
        { value: 1, label: 'VF-e34 Standard - VinFast (50kWh, 48V)', data: {} },
        { value: 2, label: 'VF-e34 Extended - VinFast (65kWh, 48V)', data: {} },
      ]);
    }
  };

  //fetch stations nà
  const fetchStations = async () => {
    try {
      const res = await fetch('https://aspdeo123.runasp.net/api/Stations', {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },

      });

      if (!res.ok) throw new Error('Failed to fetch stations');

      const data = await res.json();

      const stationsList = (data.items || data || []).map(station => ({
        value: station.stationId || station.id,
        label: station.stationName || station.name,
      }));

      setStations(stationsList);
    } catch (err) {
      console.error('Fetch stations failed:', err);
      setStations([
        { value: 1, label: 'Trạm Đổi Pin Quận 1 - Trung tâm' },
        { value: 2, label: 'Trạm Đổi Pin Quận 2 - Thảo Điền' },
        { value: 3, label: 'Trạm Đổi Pin Quận 7 - Phú Mỹ Hưng' },
      ]);
    }
  };

  //status options nà
  const statusOptions = [
    { value: 'available', label: 'Available' },
    { value: 'swapped_out', label: 'Swapped Out' },
    { value: 'charging', label: 'Charging' },
    { value: 'maintenance', label: 'Maintenance' },
    { value: 'retired', label: 'Retired' },
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  //validate nà
  const validate = () => {
    const newErrors = {};

    if (!formData.modelId) {
      newErrors.modelId = 'Battery model is required';
    }

    if (!formData.stationId) {
      newErrors.stationId = 'Station is required';
    }

    if (!formData.manufactureDate) {
      newErrors.manufactureDate = 'Manufacture date is required';
    }

    if (!formData.purchaseDate) {
      newErrors.purchaseDate = 'Purchase date is required';
    }

    if (formData.stateOfHealth < 0 || formData.stateOfHealth > 100) {
      newErrors.stateOfHealth = 'State of health must be between 0 and 100';
    }

    if (formData.currentCharge < 0 || formData.currentCharge > 100) {
      newErrors.currentCharge = 'Current charge must be between 0 and 100';
    }

    if (formData.cycleCount < 0) {
      newErrors.cycleCount = 'Cycle count must be a positive number';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (mode === 'view') {
      onClose();
      return;
    }

    if (validate()) {
      const batteryData = {
        modelId: Number(formData.modelId),
        stationId: Number(formData.stationId),
        status: formData.status,
        currentCharge: Number(formData.currentCharge),
        cycleCount: Number(formData.cycleCount),
        manufactureDate: formData.manufactureDate,
        purchaseDate: formData.purchaseDate,
        stateOfHealth: Number(formData.stateOfHealth),
      };

      if (mode === 'create') {
        onSave(batteryData);
      } else {
        onSave({
          ...battery,
          ...batteryData,
        });
      }

      onClose();
    }
  };

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  if (!isOpen) return null;

  if (!battery && mode !== 'create') return null;

  const isViewMode = mode === 'view';
  const isEditMode = mode === 'edit';
  const isCreateMode = mode === 'create';

  const selectedModel = batteryModels.find(m => m.value === (isViewMode ? battery?.modelId : formData.modelId));

  return (
    <div className="modal-overlay" onClick={handleOverlayClick}>
      <div className="modal-container">
        <div className="modal-header">
          <h2 className="modal-title">
            {isViewMode ? 'Battery Details' : isEditMode ? 'Edit Battery' : 'Create New Battery'}
          </h2>
          <button className="modal-close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body">
          <div className="modal-form-grid">
            <Select
              label="Battery Model"
              name="modelId"
              value={isViewMode ? battery?.modelId : formData.modelId}
              onChange={handleChange}
              options={batteryModels}
              disabled={isViewMode}
              required={isEditMode || isCreateMode}
              error={errors.modelId}
            />

            <Select
              label="Station"
              name="stationId"
              value={isViewMode ? battery?.stationId : formData.stationId}
              onChange={handleChange}
              options={stations}
              disabled={isViewMode}
              required={isEditMode || isCreateMode}
              error={errors.stationId}
            />

            <Input
              label="Manufacturer"
              name="manufacturer"
              type="text"
              value={formData.manufacturer}
              onChange={handleChange}
              disabled={isViewMode}
              required={isEditMode || isCreateMode}
              error={errors.manufacturer}
            />

            <Input
              label="Cycle Count"
              name="cycleCount"
              type="number"
              value={formData.cycleCount}
              onChange={handleChange}
              disabled={isViewMode}
              required={isEditMode || isCreateMode}
              min="0"
              error={errors.cycleCount}
            />

            <Input
              label="State of Health (%)"
              name="stateOfHealth"
              type="number"
              value={formData.stateOfHealth}
              onChange={handleChange}
              disabled={isViewMode}
              required={isEditMode || isCreateMode}
              min="0"
              max="100"
              error={errors.stateOfHealth}
            />

            <Input
              label="Current Charge (%)"
              name="currentCharge"
              type="number"
              value={formData.currentCharge}
              onChange={handleChange}
              disabled={isViewMode}
              required={isEditMode || isCreateMode}
              min="0"
              max="100"
              error={errors.currentCharge}
            />



            <Input
              label="Manufacture Date"
              name="manufactureDate"
              type="date"
              value={formData.manufactureDate}
              onChange={handleChange}
              disabled={isViewMode}
              required={isEditMode || isCreateMode}
              error={errors.manufactureDate}
            />

            <Input
              label="Purchase Date"
              name="purchaseDate"
              type="date"
              value={formData.purchaseDate}
              onChange={handleChange}
              disabled={isViewMode}
              required={isEditMode || isCreateMode}
              error={errors.purchaseDate}
            />

            <Select
              label="Status"
              name="status"
              value={formData.status}
              onChange={handleChange}
              options={statusOptions}
              disabled={isViewMode}
              required={isEditMode || isCreateMode}
            />

            <Input
              label="Last Checkup Date"
              name="lastCheckupDate"
              type="date"
              value={formData.lastCheckupDate}
              onChange={handleChange}
              disabled={isViewMode}
              required={isEditMode || isCreateMode}
              error={errors.lastCheckupDate}
            />

          </div>

          {isViewMode && selectedModel && (
            <div className="modal-info-section">
              <h3 className="info-section-title">Model Information</h3>
              <div className="modal-info-grid">
                <div className="info-item">
                  <span className="info-label">Model Name:</span>
                  <span className="info-value">{battery.modelName || 'N/A'}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Manufacturer:</span>
                  <span className="info-value">{battery.manufacturer || 'N/A'}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Capacity:</span>
                  <span className="info-value">{selectedModel.data?.capacityKwh || 'N/A'} kWh</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Voltage:</span>
                  <span className="info-value">{selectedModel.data?.voltage || 'N/A'} V</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Expected Life Cycles:</span>
                  <span className="info-value">{selectedModel.data?.expectedLifeCycles || 'N/A'}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Last Checkup:</span>
                  <span className="info-value">
                    {battery.lastCheckupDate
                      ? new Date(battery.lastCheckupDate).toLocaleDateString()
                      : 'N/A'}
                  </span>
                </div>
              </div>
            </div>
          )}
        </form>

        <div className="modal-footer">
          {isEditMode || isCreateMode ? (
            <>
              <Button variant="ghost" onClick={onClose}>
                Cancel
              </Button>
              <Button variant="primary" onClick={handleSubmit} disabled={loading}>
                {loading ? 'Saving...' : isCreateMode ? 'Create Battery' : 'Save Changes'}
              </Button>
            </>
          ) : (
            <Button variant="primary" onClick={onClose}>
              Close
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default BatteryModal;