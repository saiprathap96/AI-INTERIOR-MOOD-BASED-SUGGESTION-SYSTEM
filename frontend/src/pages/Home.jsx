import { useState, useEffect, useRef } from 'react'
import axios from 'axios'
import { Wand2, Loader2, ChevronRight, AlertCircle, Sofa, Bed, UtensilsCrossed, Briefcase, Star } from 'lucide-react'
import MoodBoardOutput from '../components/MoodBoardOutput'
import { useToast } from '../components/ToastProvider'

const ROOM_TYPES = [
  'Living Room', 'Bedroom', 'Dining Room', 'Office Room',
  'Kids Room', 'Guest Room', 'Study Room', 'Pooja Room',
]

const COLOUR_PRESETS = [
  'Brown and Cream', 'White and Gold', 'Dark Grey and Black',
  'Natural Wood', 'Walnut and Champagne', 'Beige and Ivory',
  'Modern Grey', 'Teak and White',
]

const PRESET_TEMPLATES = [
  { icon: <Sofa size={14} />, name: 'Budget Living Room Set' },
  { icon: <Bed size={14} />, name: 'Luxury Bedroom Set' },
  { icon: <Briefcase size={14} />, name: 'Office Furniture Setup' },
  { icon: <UtensilsCrossed size={14} />, name: 'Compact Dining Set' },
  { icon: <Star size={14} />, name: 'Export Grade Premium Set' },
]

const INITIAL_FORM = {
  roomType: '',
  colourPreference: '',
  budget: '',
  primaryContext: '',
  requirements: '',
  constraints: '',
}

const INITIAL_ERRORS = {}

export default function HomePage() {
  const addToast = useToast()
  const outputRef = useRef(null)

  const [form, setForm] = useState(INITIAL_FORM)
  const [errors, setErrors] = useState(INITIAL_ERRORS)
  const [loading, setLoading] = useState(false)
  const [output, setOutput] = useState(null)
  const [templates, setTemplates] = useState([])
  const [activeTemplate, setActiveTemplate] = useState(null)

  useEffect(() => {
    axios.get('/api/templates')
      .then((res) => { if (res.data.success) setTemplates(res.data.data) })
      .catch(() => {}) // Silently fail
  }, [])

  const handleTemplateClick = (template) => {
    setActiveTemplate(template.name)
    setForm({
      roomType: template.roomType,
      colourPreference: template.colourPreference,
      budget: String(template.budget),
      primaryContext: template.primaryContext,
      requirements: template.requirements,
      constraints: template.constraints,
    })
    setErrors({})
    setOutput(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const validate = () => {
    const newErrors = {}
    if (!form.roomType) newErrors.roomType = 'Please select a room type.'
    if (!form.colourPreference.trim()) newErrors.colourPreference = 'Colour preference is required.'
    if (!form.budget || isNaN(Number(form.budget)) || Number(form.budget) <= 0) {
      newErrors.budget = 'Please enter a valid budget amount.'
    } else if (Number(form.budget) < 1000) {
      newErrors.budget = 'Budget should be at least ₹1,000.'
    } else if (Number(form.budget) > 10000000) {
      newErrors.budget = 'Budget seems too high. Please verify.'
    }
    if (!form.primaryContext.trim() || form.primaryContext.trim().length < 10) {
      newErrors.primaryContext = 'Please provide more context (at least 10 characters).'
    }
    if (!form.requirements.trim() || form.requirements.trim().length < 10) {
      newErrors.requirements = 'Please describe your requirements (at least 10 characters).'
    }
    if (!form.constraints.trim() || form.constraints.trim().length < 5) {
      newErrors.constraints = 'Please describe your constraints (at least 5 characters).'
    }
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const doGenerate = async (currentForm) => {
    setLoading(true)
    try {
      const res = await axios.post('/api/generate', {
        ...currentForm,
        budget: Number(currentForm.budget),
      })
      if (res.data.success) {
        setOutput({
          ...res.data.data,
        })
        addToast('Mood board generated successfully!', 'success')
        setTimeout(() => outputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100)
      }
    } catch (err) {
      const msg = err.response?.data?.errors
        ? Object.values(err.response.data.errors).join(', ')
        : err.response?.data?.error || 'Failed to generate. Please try again.'
      addToast(msg, 'error')
      if (err.response?.data?.errors) setErrors(err.response.data.errors)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) {
      addToast('Please fix the form errors before submitting.', 'error')
      return
    }
    setOutput(null)
    await doGenerate(form)
  }

  const handleRegenerate = async () => {
    await doGenerate(form)
  }

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }))
  }

  const handleClear = () => {
    setForm(INITIAL_FORM)
    setErrors({})
    setOutput(null)
    setActiveTemplate(null)
  }

  // Determine if templates from DB or fallback presets
  const templateList = templates.length > 0 ? templates : PRESET_TEMPLATES.map((t) => ({ name: t.name, icon: t.icon }))

  return (
    <div className="page-container">
      {/* Page Header */}
      <div className="page-header">
        <h1>
          🪑 AI Furniture <span className="gold-accent">Mood Board</span> Generator
        </h1>
        <p>Get a complete furniture set suggestion tailored to your room, budget, and style preferences.</p>
      </div>

      {/* Template Presets */}
      <div className="card" style={{ marginBottom: 'var(--space-xl)' }}>
        <div className="card-title">
          <Wand2 size={20} /> Quick Start Templates
        </div>
        <p style={{ fontSize: 'var(--text-sm)', color: 'var(--clr-text-muted)', marginBottom: 'var(--space-md)' }}>
          Select a preset to auto-fill the form with a common scenario:
        </p>
        <div className="template-chips">
          {PRESET_TEMPLATES.map((tmpl, i) => {
            const dbTemplate = templates.find((t) => t.name === tmpl.name)
            const target = dbTemplate || tmpl
            return (
              <button
                key={i}
                className={`template-chip${activeTemplate === tmpl.name ? ' active' : ''}`}
                onClick={() => dbTemplate ? handleTemplateClick(dbTemplate) : null}
                id={`template-${tmpl.name.replace(/\s+/g, '-').toLowerCase()}`}
                title={dbTemplate ? 'Click to use this template' : 'Template not yet available (connect backend)'}
                style={{ opacity: dbTemplate ? 1 : 0.7 }}
              >
                {tmpl.icon}
                {tmpl.name}
              </button>
            )
          })}
        </div>
      </div>

      {/* Input Form */}
      <div className="card">
        <div className="card-title">
          <ChevronRight size={20} /> Room & Style Details
        </div>

        <form onSubmit={handleSubmit} noValidate id="moodboard-form">
          {/* Row 1: Room Type + Colour */}
          <div className="grid-2">
            {/* Room Type */}
            <div className="form-group">
              <label className="form-label" htmlFor="roomType">
                Room Type <span className="required">*</span>
              </label>
              <select
                id="roomType"
                className={`form-select${errors.roomType ? ' error' : ''}`}
                value={form.roomType}
                onChange={(e) => handleChange('roomType', e.target.value)}
              >
                <option value="">— Select a room type —</option>
                {ROOM_TYPES.map((rt) => <option key={rt} value={rt}>{rt}</option>)}
              </select>
              {errors.roomType && <div className="error-message"><AlertCircle size={12} /> {errors.roomType}</div>}
              <div className="helper-text">The type of room you want to furnish.</div>
            </div>

            {/* Colour Preference */}
            <div className="form-group">
              <label className="form-label" htmlFor="colourPreference">
                Colour Preference <span className="required">*</span>
              </label>
              <input
                id="colourPreference"
                list="colour-suggestions"
                className={`form-input${errors.colourPreference ? ' error' : ''}`}
                placeholder="e.g., Brown and Cream, White and Gold..."
                value={form.colourPreference}
                onChange={(e) => handleChange('colourPreference', e.target.value)}
                maxLength={100}
              />
              <datalist id="colour-suggestions">
                {COLOUR_PRESETS.map((c) => <option key={c} value={c} />)}
              </datalist>
              {errors.colourPreference
                ? <div className="error-message"><AlertCircle size={12} /> {errors.colourPreference}</div>
                : <div className="helper-text">Your preferred color theme or palette.</div>}
            </div>
          </div>

          {/* Budget */}
          <div className="form-group">
            <label className="form-label" htmlFor="budget">
              Budget (INR) <span className="required">*</span>
            </label>
            <div className="budget-input-wrapper">
              <span className="budget-prefix">₹</span>
              <input
                id="budget"
                type="number"
                className={`form-input${errors.budget ? ' error' : ''}`}
                placeholder="e.g., 75000"
                value={form.budget}
                onChange={(e) => handleChange('budget', e.target.value)}
                min="1000"
                max="10000000"
              />
            </div>
            {errors.budget
              ? <div className="error-message"><AlertCircle size={12} /> {errors.budget}</div>
              : <div className="helper-text">
                  Total furniture budget in Indian Rupees.
                  {form.budget && !isNaN(form.budget) && Number(form.budget) > 0 &&
                    <strong style={{ marginLeft: 8, color: 'var(--clr-success)' }}>
                      ₹{Number(form.budget).toLocaleString('en-IN')}
                    </strong>}
                </div>}
          </div>

          {/* Primary Context */}
          <div className="form-group">
            <label className="form-label" htmlFor="primaryContext">
              Primary Subject / Context <span className="required">*</span>
            </label>
            <textarea
              id="primaryContext"
              className={`form-textarea${errors.primaryContext ? ' error' : ''}`}
              placeholder="e.g., A complete living room setup for a middle-class family home in Visakhapatnam. The room is 14x16 feet with two windows and moderate natural light."
              value={form.primaryContext}
              onChange={(e) => handleChange('primaryContext', e.target.value)}
              rows={3}
              maxLength={600}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              {errors.primaryContext
                ? <div className="error-message"><AlertCircle size={12} /> {errors.primaryContext}</div>
                : <div className="helper-text">Describe the context, home type, and room dimensions.</div>}
              <div className={`char-counter${form.primaryContext.length > 550 ? ' warning' : ''}`}>
                {form.primaryContext.length}/600
              </div>
            </div>
          </div>

          {/* Specific Requirements */}
          <div className="form-group">
            <label className="form-label" htmlFor="requirements">
              Specific Requirements <span className="required">*</span>
            </label>
            <textarea
              id="requirements"
              className={`form-textarea${errors.requirements ? ' error' : ''}`}
              placeholder="e.g., Need a 3-seater sofa, center table, TV unit, 2 side tables, and a bookshelf. Prefer solid wood over engineered wood. Must have storage."
              value={form.requirements}
              onChange={(e) => handleChange('requirements', e.target.value)}
              rows={4}
              maxLength={800}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              {errors.requirements
                ? <div className="error-message"><AlertCircle size={12} /> {errors.requirements}</div>
                : <div className="helper-text">List the specific furniture items or features you need.</div>}
              <div className={`char-counter${form.requirements.length > 750 ? ' warning' : ''}`}>
                {form.requirements.length}/800
              </div>
            </div>
          </div>

          {/* Constraints */}
          <div className="form-group">
            <label className="form-label" htmlFor="constraints">
              Constraints &amp; Preferences <span className="required">*</span>
            </label>
            <textarea
              id="constraints"
              className={`form-textarea${errors.constraints ? ' error' : ''}`}
              placeholder="e.g., No bright colors. Must be easy to clean. Prefer Indian wood brands. Family has small children so no sharp edges. Delivery within 2 weeks preferred."
              value={form.constraints}
              onChange={(e) => handleChange('constraints', e.target.value)}
              rows={3}
              maxLength={600}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              {errors.constraints
                ? <div className="error-message"><AlertCircle size={12} /> {errors.constraints}</div>
                : <div className="helper-text">Any restrictions, deal-breakers, or special preferences.</div>}
              <div className={`char-counter${form.constraints.length > 550 ? ' warning' : ''}`}>
                {form.constraints.length}/600
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div style={{ display: 'flex', gap: 'var(--space-md)', flexWrap: 'wrap', marginTop: 'var(--space-lg)' }}>
            <button
              type="submit"
              className="btn btn-gold btn-lg"
              disabled={loading}
              id="generate-btn"
              style={{ flex: 1, minWidth: 200 }}
            >
              {loading
                ? <><Loader2 size={20} style={{ animation: 'spin 0.8s linear infinite' }} /> Generating Mood Board...</>
                : <><Wand2 size={20} /> Generate Mood Board</>}
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={handleClear}
              disabled={loading}
              id="clear-form-btn"
            >
              Clear Form
            </button>
          </div>
        </form>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="card mt-xl">
          <div className="loading-overlay">
            <div className="spinner" />
            <div className="loading-text">✨ Generating your Mood Board...</div>
            <div className="loading-subtext">
              Our AI is crafting a personalized furniture suggestion for your {form.roomType || 'room'}.
              <br />This usually takes 10–20 seconds.
            </div>
          </div>
        </div>
      )}

      {/* Output */}
      {output && !loading && (
        <div ref={outputRef} className="mt-xl">
          <MoodBoardOutput
            output={output}
            inputs={form}
            onRegenerate={handleRegenerate}
          />
        </div>
      )}
    </div>
  )
}
