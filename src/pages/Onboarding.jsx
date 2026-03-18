import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { UserPlus, MapPin, Truck, DollarSign, Shield, CheckCircle, ArrowRight, ArrowLeft, Sparkles, AlertCircle } from 'lucide-react';
import './Onboarding.css';

const STEPS = ['Personal Info', 'Work Details', 'Risk Profile', 'Review & Confirm'];

export default function Onboarding() {
  const { registerWorker, createPolicy, calculatePremium, CITIES, PLATFORMS } = useApp();
  const [step, setStep] = useState(0);
  const [formData, setFormData] = useState({
    firstName: '', lastName: '', phone: '', email: '',
    city: '', platform: '', vehicleType: 'Motorcycle',
    avgWeeklyEarning: 5000, avgDeliveriesPerDay: 15,
  });
  const [premiumResult, setPremiumResult] = useState(null);
  const [submitted, setSubmitted] = useState(false);

  const updateField = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleCalculateRisk = () => {
    const result = calculatePremium(formData);
    setPremiumResult(result);
  };

  const handleSubmit = () => {
    const cityObj = CITIES.find(c => c.id === formData.city);
    const platformObj = PLATFORMS.find(p => p.id === formData.platform);

    const worker = registerWorker({
      ...formData,
      city: cityObj,
      platform: platformObj,
      riskScore: premiumResult?.riskScore || 50,
    });

    createPolicy({
      workerId: worker.id,
      workerName: `${formData.firstName} ${formData.lastName}`,
      city: cityObj.name,
      platform: platformObj.name,
      weeklyPremium: premiumResult.weeklyPremium,
      maxCoverage: premiumResult.maxCoverage,
      riskScore: premiumResult.riskScore,
      coveredDisruptions: premiumResult.coveredDisruptions.map(d => d.id),
      autoRenew: true,
    });

    setSubmitted(true);
  };

  const canProceed = () => {
    switch (step) {
      case 0: return formData.firstName && formData.lastName && formData.phone;
      case 1: return formData.city && formData.platform && formData.avgWeeklyEarning > 0;
      case 2: return premiumResult !== null;
      default: return true;
    }
  };

  if (submitted) {
    return (
      <div className="page-container">
        <div className="success-screen animate-fade-in-up">
          <div className="success-icon">
            <CheckCircle size={64} />
          </div>
          <h2>Welcome to GigShield!</h2>
          <p>Your insurance policy has been created successfully.</p>
          <div className="success-details glass-card">
            <div className="success-row">
              <span>Worker</span>
              <strong>{formData.firstName} {formData.lastName}</strong>
            </div>
            <div className="success-row">
              <span>Weekly Premium</span>
              <strong>₹{premiumResult?.weeklyPremium}</strong>
            </div>
            <div className="success-row">
              <span>Max Coverage</span>
              <strong>₹{premiumResult?.maxCoverage}</strong>
            </div>
            <div className="success-row">
              <span>Risk Score</span>
              <strong>{premiumResult?.riskScore}/100</strong>
            </div>
          </div>
          <button className="btn-primary" onClick={() => { setSubmitted(false); setStep(0); setFormData({ firstName: '', lastName: '', phone: '', email: '', city: '', platform: '', vehicleType: 'Motorcycle', avgWeeklyEarning: 5000, avgDeliveriesPerDay: 15 }); setPremiumResult(null); }}>
            <UserPlus size={16} /> Register Another Worker
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header animate-fade-in-up">
        <h1 className="page-title">Worker Onboarding</h1>
        <p className="page-subtitle">Register a new delivery partner and create their income protection policy</p>
      </div>

      {/* Stepper */}
      <div className="stepper animate-fade-in-up delay-1">
        {STEPS.map((s, i) => (
          <div key={i} className={`step ${i === step ? 'active' : i < step ? 'completed' : ''}`}>
            <div className="step-number">
              {i < step ? <CheckCircle size={16} /> : i + 1}
            </div>
            <span className="step-label">{s}</span>
            {i < STEPS.length - 1 && <div className="step-line" />}
          </div>
        ))}
      </div>

      {/* Form Content */}
      <div className="onboarding-content animate-fade-in-up delay-2">
        <div className="glass-card form-card">
          {step === 0 && (
            <div className="form-step">
              <div className="step-header">
                <UserPlus size={24} style={{ color: 'var(--primary-400)' }} />
                <div>
                  <h3>Personal Information</h3>
                  <p>Basic details of the delivery partner</p>
                </div>
              </div>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">First Name *</label>
                  <input className="form-input" placeholder="Enter first name" value={formData.firstName} onChange={e => updateField('firstName', e.target.value)} id="input-first-name" />
                </div>
                <div className="form-group">
                  <label className="form-label">Last Name *</label>
                  <input className="form-input" placeholder="Enter last name" value={formData.lastName} onChange={e => updateField('lastName', e.target.value)} id="input-last-name" />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone Number *</label>
                  <input className="form-input" placeholder="+91 9876543210" value={formData.phone} onChange={e => updateField('phone', e.target.value)} id="input-phone" />
                </div>
                <div className="form-group">
                  <label className="form-label">Email (Optional)</label>
                  <input className="form-input" placeholder="worker@example.com" value={formData.email} onChange={e => updateField('email', e.target.value)} id="input-email" />
                </div>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="form-step">
              <div className="step-header">
                <Truck size={24} style={{ color: 'var(--accent-400)' }} />
                <div>
                  <h3>Work Details</h3>
                  <p>Delivery platform and location information</p>
                </div>
              </div>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">City *</label>
                  <select className="form-select" value={formData.city} onChange={e => updateField('city', e.target.value)} id="select-city">
                    <option value="">Select city</option>
                    {CITIES.map(c => <option key={c.id} value={c.id}>{c.name}, {c.state}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Platform *</label>
                  <select className="form-select" value={formData.platform} onChange={e => updateField('platform', e.target.value)} id="select-platform">
                    <option value="">Select platform</option>
                    {PLATFORMS.map(p => <option key={p.id} value={p.id}>{p.name} ({p.type})</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Vehicle Type</label>
                  <select className="form-select" value={formData.vehicleType} onChange={e => updateField('vehicleType', e.target.value)} id="select-vehicle">
                    <option value="Bicycle">🚲 Bicycle</option>
                    <option value="E-bike">⚡ E-bike</option>
                    <option value="Scooter">🛵 Scooter</option>
                    <option value="Motorcycle">🏍️ Motorcycle</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Avg. Weekly Earning (₹) *</label>
                  <input className="form-input" type="number" min="1000" max="30000" value={formData.avgWeeklyEarning} onChange={e => updateField('avgWeeklyEarning', parseInt(e.target.value) || 0)} id="input-earning" />
                </div>
                <div className="form-group">
                  <label className="form-label">Avg. Deliveries/Day</label>
                  <input className="form-input" type="number" min="1" max="50" value={formData.avgDeliveriesPerDay} onChange={e => updateField('avgDeliveriesPerDay', parseInt(e.target.value) || 0)} id="input-deliveries" />
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="form-step">
              <div className="step-header">
                <Sparkles size={24} style={{ color: 'var(--warning-400)' }} />
                <div>
                  <h3>AI Risk Assessment</h3>
                  <p>Our AI analyzes your profile to calculate personalized premiums</p>
                </div>
              </div>

              {!premiumResult ? (
                <div className="risk-calculate-section">
                  <div className="risk-factors glass-card">
                    <h4>Risk Factors Analyzed</h4>
                    <div className="factor-list">
                      <div className="factor-item"><MapPin size={16} /> City-specific weather & pollution history</div>
                      <div className="factor-item"><Truck size={16} /> Vehicle type & delivery volume</div>
                      <div className="factor-item"><DollarSign size={16} /> Weekly earning level</div>
                      <div className="factor-item"><Shield size={16} /> Seasonal disruption patterns</div>
                      <div className="factor-item"><AlertCircle size={16} /> Platform reliability metrics</div>
                    </div>
                  </div>
                  <button className="btn-primary calculate-btn" onClick={handleCalculateRisk} id="btn-calculate-risk">
                    <Sparkles size={16} /> Run AI Risk Assessment
                  </button>
                </div>
              ) : (
                <div className="risk-result animate-fade-in-up">
                  <div className="risk-score-display">
                    <div className="risk-score-circle" style={{
                      '--score': premiumResult.riskScore,
                      '--color': premiumResult.riskScore > 70 ? '#ef4444' : premiumResult.riskScore > 40 ? '#f59e0b' : '#10b981'
                    }}>
                      <span className="risk-score-value">{premiumResult.riskScore}</span>
                      <span className="risk-score-label">Risk Score</span>
                    </div>
                    <div className="premium-details">
                      <div className="premium-main">
                        <span className="premium-amount">₹{premiumResult.weeklyPremium}</span>
                        <span className="premium-period">/week</span>
                      </div>
                      <p className="premium-coverage">Coverage up to ₹{premiumResult.maxCoverage.toLocaleString()}/week</p>
                    </div>
                  </div>

                  <div className="premium-breakdown glass-card">
                    <h4>Premium Breakdown</h4>
                    <div className="breakdown-list">
                      <div className="breakdown-item">
                        <span>Base Premium</span>
                        <span>₹{premiumResult.breakdown.basePremium}</span>
                      </div>
                      <div className="breakdown-item">
                        <span>City Risk Adjustment</span>
                        <span className={parseFloat(premiumResult.breakdown.cityAdjustment) > 0 ? 'text-danger' : 'text-success'}>{premiumResult.breakdown.cityAdjustment}</span>
                      </div>
                      <div className="breakdown-item">
                        <span>Vehicle Factor</span>
                        <span>{premiumResult.breakdown.vehicleAdjustment}</span>
                      </div>
                      <div className="breakdown-item">
                        <span>Volume Factor</span>
                        <span>{premiumResult.breakdown.volumeAdjustment}</span>
                      </div>
                      <div className="breakdown-item">
                        <span>Seasonal Factor</span>
                        <span>{premiumResult.breakdown.seasonalAdjustment}</span>
                      </div>
                    </div>
                  </div>

                  <div className="covered-disruptions">
                    <h4>Covered Disruptions</h4>
                    <div className="disruption-tags">
                      {premiumResult.coveredDisruptions.map(d => (
                        <span key={d.id} className="disruption-tag">{d.icon} {d.name}</span>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {step === 3 && (
            <div className="form-step">
              <div className="step-header">
                <Shield size={24} style={{ color: 'var(--accent-400)' }} />
                <div>
                  <h3>Review & Confirm</h3>
                  <p>Review all details before creating the policy</p>
                </div>
              </div>
              <div className="review-section">
                <div className="review-card glass-card">
                  <h4>Worker Details</h4>
                  <div className="review-grid">
                    <div className="review-item"><span>Name</span><strong>{formData.firstName} {formData.lastName}</strong></div>
                    <div className="review-item"><span>Phone</span><strong>{formData.phone}</strong></div>
                    <div className="review-item"><span>City</span><strong>{CITIES.find(c => c.id === formData.city)?.name || '-'}</strong></div>
                    <div className="review-item"><span>Platform</span><strong>{PLATFORMS.find(p => p.id === formData.platform)?.name || '-'}</strong></div>
                    <div className="review-item"><span>Vehicle</span><strong>{formData.vehicleType}</strong></div>
                    <div className="review-item"><span>Avg. Earning</span><strong>₹{formData.avgWeeklyEarning}/week</strong></div>
                  </div>
                </div>
                <div className="review-card glass-card">
                  <h4>Policy Details</h4>
                  <div className="review-grid">
                    <div className="review-item"><span>Weekly Premium</span><strong className="text-accent">₹{premiumResult?.weeklyPremium}</strong></div>
                    <div className="review-item"><span>Max Coverage</span><strong>₹{premiumResult?.maxCoverage?.toLocaleString()}</strong></div>
                    <div className="review-item"><span>Risk Score</span><strong>{premiumResult?.riskScore}/100</strong></div>
                    <div className="review-item"><span>Policy Duration</span><strong>7 days (auto-renew)</strong></div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="form-nav">
            {step > 0 && (
              <button className="btn-secondary" onClick={() => setStep(s => s - 1)}>
                <ArrowLeft size={16} /> Back
              </button>
            )}
            <div style={{ flex: 1 }} />
            {step < 3 ? (
              <button className="btn-primary" onClick={() => setStep(s => s + 1)} disabled={!canProceed()} id="btn-next-step">
                Next <ArrowRight size={16} />
              </button>
            ) : (
              <button className="btn-accent" onClick={handleSubmit} id="btn-submit-onboarding">
                <Shield size={16} /> Create Policy & Register
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
