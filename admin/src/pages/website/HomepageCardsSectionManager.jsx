import { useCallback, useEffect, useState } from 'react';
import {
  Plus,
  Edit,
  Trash2,
  ArrowUp,
  ArrowDown,
  Save,
  Send,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Clock,
  Eye,
  EyeOff,
  X,
  Check,
  Tag,
} from 'lucide-react';
import apiClient from '../../utils/api';
import { resolveSectionIcon } from '../../utils/sectionIcons';
import { AlertBanner, LoadingState } from '../../components/ui/AdminUI';

function makeClientCardId(title, existingCards) {
  const slug = String(title || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 36);
  const existingIds = new Set(existingCards.map((c) => c.id));
  let candidate = slug || `card-${Date.now()}`;
  let suffix = 2;
  while (existingIds.has(candidate)) {
    candidate = `${slug || 'card'}-${suffix}`;
    suffix += 1;
  }
  return candidate;
}

function normalizeSectionState(source, defaultSection, { hasSubtitle, hasFeatures, defaultIcon }) {
  const base = source && typeof source === 'object' ? source : defaultSection;
  const rawCards = Array.isArray(base.cards) ? base.cards : defaultSection.cards;

  const cards = rawCards
    .map((card, index) => ({
      id: card?.id || `card-${index + 1}`,
      title: card?.title || '',
      ...(hasSubtitle ? { subtitle: card?.subtitle || '' } : {}),
      description: card?.description || '',
      ...(hasFeatures
        ? { features: Array.isArray(card?.features) ? [...card.features] : [] }
        : {}),
      icon: card?.icon || defaultIcon,
      order: Number.isFinite(Number(card?.order)) ? Number(card.order) : index + 1,
      isActive: card?.isActive !== undefined ? Boolean(card.isActive) : true,
    }))
    .sort((a, b) => a.order - b.order);

  return {
    sectionLabel: base.sectionLabel ?? defaultSection.sectionLabel,
    heading: base.heading ?? defaultSection.heading,
    description: base.description ?? defaultSection.description,
    cards,
  };
}

export default function HomepageCardsSectionManager({ config }) {
  const {
    title,
    subtitle: managerSubtitle,
    icon: HeaderIcon,
    actionKey,
    sectionField,
    draftField,
    publishedAtField,
    defaultSection,
    iconOptions,
    defaultIcon,
    fallbackIcon,
    hasSubtitle = false,
    hasFeatures = false,
    cardNoun = 'Card',
  } = config;

  const [form, setForm] = useState(() =>
    normalizeSectionState(defaultSection, defaultSection, {
      hasSubtitle,
      hasFeatures,
      defaultIcon,
    })
  );
  const [meta, setMeta] = useState({
    hasUnpublishedChanges: false,
    draftUpdatedAt: null,
    publishedAt: null,
  });
  const [localDirty, setLocalDirty] = useState(false);
  const [loading, setLoading] = useState(true);
  const [savingAction, setSavingAction] = useState('');
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [showPreview, setShowPreview] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState(null);
  const [cardDraft, setCardDraft] = useState(null);
  const [newTagInput, setNewTagInput] = useState('');
  const [modalError, setModalError] = useState('');

  const loadSection = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiClient.get('/settings', { params: { includeDraft: 'true' } });
      const data = res.data?.data;
      if (data) {
        const hasDraft = Boolean(data[draftField]?.hasUnpublishedChanges);
        const source = hasDraft ? data[draftField] : data[sectionField];
        setForm(
          normalizeSectionState(source, defaultSection, {
            hasSubtitle,
            hasFeatures,
            defaultIcon,
          })
        );
        setMeta({
          hasUnpublishedChanges: hasDraft,
          draftUpdatedAt: data[draftField]?.updatedAt || null,
          publishedAt: data[publishedAtField] || data.updatedAt || null,
        });
        setLocalDirty(false);
      }
    } catch (err) {
      setError(err.response?.data?.message || `Failed to load ${title} content.`);
    } finally {
      setLoading(false);
    }
  }, [title, draftField, sectionField, publishedAtField, defaultSection, hasSubtitle, hasFeatures, defaultIcon]);

  useEffect(() => {
    loadSection();
  }, [loadSection]);

  const handleHeaderFieldChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setLocalDirty(true);
  };

  const openAddModal = () => {
    const nextOrder =
      form.cards.length > 0
        ? Math.max(...form.cards.map((c) => Number(c.order) || 0)) + 1
        : 1;
    setEditingIndex(null);
    setCardDraft({
      id: '',
      title: '',
      ...(hasSubtitle ? { subtitle: '' } : {}),
      description: '',
      ...(hasFeatures ? { features: [] } : {}),
      icon: defaultIcon,
      order: nextOrder,
      isActive: true,
    });
    setNewTagInput('');
    setModalError('');
    setModalOpen(true);
  };

  const openEditModal = (index) => {
    const card = form.cards[index];
    setEditingIndex(index);
    setCardDraft({
      ...card,
      ...(hasFeatures ? { features: Array.isArray(card.features) ? [...card.features] : [] } : {}),
    });
    setNewTagInput('');
    setModalError('');
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingIndex(null);
    setCardDraft(null);
    setNewTagInput('');
    setModalError('');
  };

  const handleAddFeatureTag = () => {
    const tag = newTagInput.trim();
    if (!tag || !cardDraft) return;
    if ((cardDraft.features || []).some((t) => t.toLowerCase() === tag.toLowerCase())) {
      setModalError(`Feature tag "${tag}" is already added.`);
      return;
    }
    setModalError('');
    setCardDraft((prev) => ({
      ...prev,
      features: [...(prev.features || []), tag],
    }));
    setNewTagInput('');
  };

  const handleEditFeatureTag = (tagIndex, value) => {
    setCardDraft((prev) => ({
      ...prev,
      features: (prev.features || []).map((t, idx) => (idx === tagIndex ? value : t)),
    }));
  };

  const handleRemoveFeatureTag = (tagIndex) => {
    setCardDraft((prev) => ({
      ...prev,
      features: (prev.features || []).filter((_, idx) => idx !== tagIndex),
    }));
  };

  const handleSaveCardModal = (e) => {
    e.preventDefault();
    if (!cardDraft) return;

    const cleanTitle = cardDraft.title.trim();
    const cleanSubtitle = hasSubtitle ? (cardDraft.subtitle || '').trim() : '';
    const cleanDesc = cardDraft.description.trim();

    if (!cleanTitle) {
      setModalError(`${cardNoun} title is required.`);
      return;
    }
    if (hasSubtitle && !cleanSubtitle) {
      setModalError(`${cardNoun} subtitle is required.`);
      return;
    }
    if (cleanDesc.length < 5) {
      setModalError(`${cardNoun} description must be at least 5 characters.`);
      return;
    }

    const duplicate = form.cards.some(
      (c, idx) =>
        idx !== editingIndex && c.title.trim().toLowerCase() === cleanTitle.toLowerCase()
    );
    if (duplicate) {
      setModalError(`A ${cardNoun.toLowerCase()} titled "${cleanTitle}" already exists.`);
      return;
    }

    const normalizedCard = {
      id:
        cardDraft.id ||
        makeClientCardId(
          cleanTitle,
          editingIndex !== null ? form.cards.filter((_, i) => i !== editingIndex) : form.cards
        ),
      title: cleanTitle,
      ...(hasSubtitle ? { subtitle: cleanSubtitle } : {}),
      description: cleanDesc,
      ...(hasFeatures
        ? {
            features: (cardDraft.features || [])
              .map((t) => String(t).trim())
              .filter(Boolean),
          }
        : {}),
      icon: cardDraft.icon || defaultIcon,
      order: Number.isFinite(Number(cardDraft.order)) ? Number(cardDraft.order) : form.cards.length + 1,
      isActive: Boolean(cardDraft.isActive),
    };

    setForm((prev) => {
      const nextCards = [...prev.cards];
      if (editingIndex !== null) {
        nextCards[editingIndex] = normalizedCard;
      } else {
        nextCards.push(normalizedCard);
      }
      nextCards.sort((a, b) => a.order - b.order);
      return { ...prev, cards: nextCards };
    });

    setLocalDirty(true);
    setSuccess(
      `${cardNoun} "${cleanTitle}" updated in editor. Click Save Draft or Publish to save to MongoDB.`
    );
    setError('');
    closeModal();
  };

  const handleDeleteCard = (index) => {
    const card = form.cards[index];
    if (!window.confirm(`Remove "${card.title}" from ${title}?`)) return;
    setForm((prev) => ({
      ...prev,
      cards: prev.cards
        .filter((_, idx) => idx !== index)
        .map((c, idx) => ({ ...c, order: idx + 1 })),
    }));
    setLocalDirty(true);
    setSuccess(
      `Removed "${card.title}" from editor. Click Save Draft or Publish to apply changes.`
    );
    setError('');
  };

  const handleToggleActive = (index) => {
    setForm((prev) => ({
      ...prev,
      cards: prev.cards.map((c, idx) =>
        idx === index ? { ...c, isActive: c.isActive === false } : c
      ),
    }));
    setLocalDirty(true);
    setError('');
  };

  const handleMoveCard = (index, direction) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= form.cards.length) return;

    setForm((prev) => {
      const updated = [...prev.cards];
      const [moved] = updated.splice(index, 1);
      updated.splice(targetIndex, 0, moved);
      return {
        ...prev,
        cards: updated.map((c, idx) => ({ ...c, order: idx + 1 })),
      };
    });
    setLocalDirty(true);
  };

  const validateBeforePublish = () => {
    if (!form.sectionLabel.trim() || form.sectionLabel.trim().length < 2) {
      return 'Section label is required before publishing.';
    }
    if (!form.heading.trim() || form.heading.trim().length < 3) {
      return 'Section heading must be at least 3 characters before publishing.';
    }
    if (!form.description.trim() || form.description.trim().length < 10) {
      return 'Section description must be at least 10 characters before publishing.';
    }
    for (let i = 0; i < form.cards.length; i += 1) {
      const card = form.cards[i];
      if (!card.title.trim()) {
        return `${cardNoun} #${i + 1} requires a title before publishing.`;
      }
      if (hasSubtitle && !card.subtitle?.trim()) {
        return `${cardNoun} "${card.title}" requires a subtitle before publishing.`;
      }
      if (!card.description.trim() || card.description.trim().length < 5) {
        return `${cardNoun} "${card.title}" requires a description before publishing.`;
      }
    }
    return '';
  };

  const submitSection = async (action) => {
    setError('');
    setSuccess('');

    if (action === 'publish') {
      const validationMsg = validateBeforePublish();
      if (validationMsg) {
        setError(validationMsg);
        return;
      }
    }

    setSavingAction(action);
    try {
      const payload = {
        sectionLabel: form.sectionLabel.trim(),
        heading: form.heading.trim(),
        description: form.description.trim(),
        cards: form.cards.map((c, idx) => ({
          ...c,
          order: idx + 1,
        })),
      };

      const res = await apiClient.put('/settings', {
        [actionKey]: action,
        [sectionField]: payload,
      });

      const updated = res.data?.data;
      setLocalDirty(false);

      if (action === 'draft') {
        setMeta((prev) => ({
          ...prev,
          hasUnpublishedChanges: true,
          draftUpdatedAt: updated?.[draftField]?.updatedAt || new Date().toISOString(),
        }));
        setSuccess(
          res.data?.message ||
            'Draft saved! Live homepage remains unchanged until you click Publish.'
        );
      } else {
        setMeta({
          hasUnpublishedChanges: false,
          draftUpdatedAt: null,
          publishedAt: updated?.[publishedAtField] || new Date().toISOString(),
        });
        setSuccess(
          res.data?.message ||
            `${title} published! Refresh the public homepage to verify live changes.`
        );
      }
    } catch (err) {
      setError(err.response?.data?.message || `Failed to ${action} ${title}.`);
    } finally {
      setSavingAction('');
    }
  };

  const handleDiscardDraft = async () => {
    if (
      !window.confirm(
        `Discard unpublished ${title} draft and revert to the currently published content?`
      )
    ) {
      return;
    }

    setSavingAction('discard');
    setError('');
    setSuccess('');
    try {
      const res = await apiClient.put('/settings', { [actionKey]: 'discard-draft' });
      const data = res.data?.data;
      if (data) {
        setForm(
          normalizeSectionState(data[sectionField], defaultSection, {
            hasSubtitle,
            hasFeatures,
            defaultIcon,
          })
        );
      }
      setMeta((prev) => ({
        ...prev,
        hasUnpublishedChanges: false,
        draftUpdatedAt: null,
      }));
      setLocalDirty(false);
      setSuccess(`Draft discarded. Editor restored to published ${title} content.`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to discard draft.');
    } finally {
      setSavingAction('');
    }
  };

  if (loading) {
    return <LoadingState message={`Loading ${title} settings...`} />;
  }

  const activePreviewCards = form.cards.filter((c) => c.isActive !== false);

  return (
    <div className="space-y-6">
      {/* Status & Primary Action Header */}
      <div className="admin-card p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            {HeaderIcon && <HeaderIcon className="w-5 h-5 text-accent" />}
            <h4 className="text-lg font-bold text-slate-900">{title}</h4>
            {meta.hasUnpublishedChanges ? (
              <span className="inline-flex items-center gap-1.5 bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold px-2.5 py-0.5 rounded-md">
                <Clock className="w-3.5 h-3.5" />
                Unpublished Draft
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold px-2.5 py-0.5 rounded-md">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Published Live
              </span>
            )}
            {localDirty && (
              <span className="inline-flex items-center gap-1 bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold px-2.5 py-0.5 rounded-md">
                Unsaved Edits
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500">
            {meta.hasUnpublishedChanges && meta.draftUpdatedAt
              ? `Draft saved on ${new Date(meta.draftUpdatedAt).toLocaleString('en-IN')}. Click Publish to update the live homepage.`
              : meta.publishedAt
                ? `Last published on ${new Date(meta.publishedAt).toLocaleString('en-IN')}.`
                : managerSubtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowPreview((p) => !p)}
            className="admin-btn-secondary text-xs sm:text-sm px-3.5 py-2"
          >
            <Eye className="w-4 h-4" />
            {showPreview ? 'Hide Preview' : 'Show Preview'}
          </button>

          {meta.hasUnpublishedChanges && (
            <button
              type="button"
              onClick={handleDiscardDraft}
              disabled={Boolean(savingAction)}
              className="admin-btn-danger px-3.5 py-2"
            >
              <RotateCcw className="w-4 h-4" />
              Discard Draft
            </button>
          )}

          <button
            type="button"
            onClick={() => submitSection('draft')}
            disabled={Boolean(savingAction)}
            className="admin-btn-soft px-4 py-2 text-xs sm:text-sm"
          >
            {savingAction === 'draft' ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            Save Draft
          </button>

          <button
            type="button"
            onClick={() => submitSection('publish')}
            disabled={Boolean(savingAction)}
            className="admin-btn-primary text-xs sm:text-sm px-5 py-2"
          >
            {savingAction === 'publish' ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
            Publish
          </button>
        </div>
      </div>

      <AlertBanner type="success" message={success} />
      <AlertBanner type="error" message={error} />

      {/* Section Header Copy */}
      <div className="admin-card p-6 space-y-4">
        <h5 className="font-bold text-slate-900 border-b border-slate-100 pb-3">
          Section Header Text
        </h5>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="admin-label">
              Section Label <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="sectionLabel"
              value={form.sectionLabel}
              onChange={handleHeaderFieldChange}
              placeholder={defaultSection.sectionLabel}
              className="admin-input"
            />
          </div>
          <div>
            <label className="admin-label">
              Section Heading <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="heading"
              value={form.heading}
              onChange={handleHeaderFieldChange}
              placeholder={defaultSection.heading}
              className="admin-input"
            />
          </div>
        </div>
        <div>
          <label className="admin-label">
            Section Description <span className="text-red-500">*</span>
          </label>
          <textarea
            name="description"
            rows={2}
            value={form.description}
            onChange={handleHeaderFieldChange}
            placeholder={defaultSection.description}
            className="admin-textarea"
          />
        </div>
      </div>

      {/* Cards Management List */}
      <div className="admin-card p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h5 className="font-bold text-slate-900">
              {title} Cards ({form.cards.length})
            </h5>
            <p className="text-xs text-slate-500">
              Add, edit, reorder, enable/disable, or remove cards. Use Save Draft or Publish above to persist changes.
            </p>
          </div>
          <button type="button" onClick={openAddModal} className="admin-btn-primary">
            <Plus className="w-4 h-4" />
            Add {cardNoun}
          </button>
        </div>

        {form.cards.length === 0 ? (
          <div className="text-center py-10 text-sm text-slate-500 border border-dashed border-slate-200 rounded-lg">
            No {cardNoun.toLowerCase()}s added yet. Click &ldquo;Add {cardNoun}&rdquo; to create one.
          </div>
        ) : (
          <div className="space-y-3">
            {form.cards.map((card, index) => {
              const Icon = resolveSectionIcon(card.icon, fallbackIcon);
              const active = card.isActive !== false;
              return (
                <div
                  key={card.id || index}
                  className={`border rounded-lg p-4 transition-colors ${
                    active
                      ? 'bg-slate-50/70 border-slate-200'
                      : 'bg-slate-100/80 border-slate-200 opacity-75'
                  }`}
                >
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div className="flex items-start gap-3.5 min-w-0 flex-1">
                      <div className="flex flex-col items-center gap-1 pt-0.5">
                        <button
                          type="button"
                          onClick={() => handleMoveCard(index, -1)}
                          disabled={index === 0}
                          className="p-1 rounded border border-slate-200 bg-white text-slate-600 hover:border-primary hover:text-primary disabled:opacity-30"
                          title="Move up"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-[11px] font-bold text-slate-500 tabular-nums">
                          #{index + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleMoveCard(index, 1)}
                          disabled={index === form.cards.length - 1}
                          className="p-1 rounded border border-slate-200 bg-white text-slate-600 hover:border-primary hover:text-primary disabled:opacity-30"
                          title="Move down"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div
                        className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                          hasSubtitle
                            ? 'bg-primary text-white shadow-sm'
                            : 'bg-blue-50 text-accent border border-blue-100'
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h6 className="font-bold text-slate-900 text-sm sm:text-base">
                            {card.title}
                          </h6>
                          {!active && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-slate-200 text-slate-700 px-2 py-0.5 rounded-md">
                              <EyeOff className="w-3 h-3" /> Hidden
                            </span>
                          )}
                        </div>
                        {hasSubtitle && card.subtitle && (
                          <p className="text-xs font-semibold text-accent mt-0.5">
                            {card.subtitle}
                          </p>
                        )}
                        <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
                          {card.description}
                        </p>
                        {hasFeatures && Array.isArray(card.features) && card.features.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 mt-2.5">
                            {card.features.map((feat, fIdx) => (
                              <span
                                key={fIdx}
                                className="inline-flex items-center gap-1 text-[11px] font-medium bg-blue-50 text-primary border border-blue-100 px-2 py-0.5 rounded-md"
                              >
                                <Check className="w-3 h-3 text-accent" />
                                {feat}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 md:flex-shrink-0">
                      <button
                        type="button"
                        onClick={() => handleToggleActive(index)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-semibold border transition-colors ${
                          active
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100'
                            : 'bg-slate-200 border-slate-300 text-slate-700 hover:bg-slate-300'
                        }`}
                      >
                        {active ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" /> Active
                          </>
                        ) : (
                          <>
                            <EyeOff className="w-3.5 h-3.5" /> Disabled
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => openEditModal(index)}
                        className="admin-btn-soft"
                      >
                        <Edit className="w-3.5 h-3.5" /> Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteCard(index)}
                        className="admin-btn-danger"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Delete
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Live Homepage Preview */}
      {showPreview && (
        <div className="admin-card overflow-hidden">
          <div className="px-5 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs font-semibold text-slate-600">
            <span>Live Public Homepage Preview ({activePreviewCards.length} active cards)</span>
            <span>Exact Frontend Typography &amp; Layout</span>
          </div>

          <div
            className={`p-6 sm:p-8 ${
              hasSubtitle ? 'bg-white' : 'bg-slate-50 border-t border-slate-200/70'
            }`}
          >
            <div className="text-center max-w-2xl mx-auto mb-8">
              <span className="text-xs font-bold uppercase tracking-widest text-accent">
                {form.sectionLabel}
              </span>
              <h2 className="text-2xl font-bold text-primary mt-1.5">{form.heading}</h2>
              <p className="text-sm text-slate-600 mt-1.5">{form.description}</p>
            </div>

            {activePreviewCards.length === 0 ? (
              <div className="text-center py-6 text-xs text-slate-500">
                All cards are currently disabled or removed. Enable at least one card to show it on the public homepage.
              </div>
            ) : hasSubtitle ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {activePreviewCards.map((card) => {
                  const Icon = resolveSectionIcon(card.icon, fallbackIcon);
                  return (
                    <div
                      key={card.id}
                      className="bg-slate-50/70 border border-slate-200 rounded-2xl p-6 shadow-sm"
                    >
                      <div className="flex items-start gap-4">
                        <div className="w-11 h-11 rounded-xl bg-primary text-white flex items-center justify-center flex-shrink-0 shadow-sm">
                          <Icon className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="text-base font-bold text-primary">{card.title}</h3>
                          <p className="text-xs font-semibold text-accent mt-0.5">
                            {card.subtitle}
                          </p>
                          <p className="text-xs sm:text-sm text-slate-600 mt-2.5 leading-relaxed">
                            {card.description}
                          </p>
                          {Array.isArray(card.features) && card.features.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 mt-3">
                              {card.features.map((feat, fIdx) => (
                                <span
                                  key={fIdx}
                                  className="inline-flex items-center gap-1 text-xs font-medium bg-blue-50 text-primary border border-blue-100 px-2.5 py-0.5 rounded-full"
                                >
                                  <Check className="w-3 h-3 text-accent" />
                                  {feat}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {activePreviewCards.map((card) => {
                  const Icon = resolveSectionIcon(card.icon, fallbackIcon);
                  return (
                    <div
                      key={card.id}
                      className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-sm"
                    >
                      <div className="w-10 h-10 rounded-xl bg-blue-50 text-accent flex items-center justify-center mb-3">
                        <Icon className="w-5 h-5" />
                      </div>
                      <h3 className="text-base font-bold text-primary mb-1.5">{card.title}</h3>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {card.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Bottom Action Footer */}
      <div className="admin-card p-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-slate-500">
          Save Draft stores edits privately in MongoDB; Publish pushes active cards live to visitors.
        </p>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => submitSection('draft')}
            disabled={Boolean(savingAction)}
            className="admin-btn-soft px-4 py-2 text-sm"
          >
            <Save className="w-4 h-4" />
            Save Draft
          </button>
          <button
            type="button"
            onClick={() => submitSection('publish')}
            disabled={Boolean(savingAction)}
            className="admin-btn-primary px-5 py-2"
          >
            <Send className="w-4 h-4" />
            Publish Live
          </button>
        </div>
      </div>

      {/* Add / Edit Card Modal */}
      {modalOpen && cardDraft && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-slate-200">
            <div className="sticky top-0 bg-primary text-white px-6 py-4 flex items-center justify-between z-10">
              <h5 className="font-bold text-base text-white">
                {editingIndex !== null ? `Edit ${cardNoun}` : `Add New ${cardNoun}`}
              </h5>
              <button
                type="button"
                onClick={closeModal}
                className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCardModal} className="p-6 space-y-5">
              {modalError && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-3.5 py-2.5 rounded-lg text-xs sm:text-sm flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{modalError}</span>
                </div>
              )}

              <div>
                <label className="admin-label">
                  Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={cardDraft.title}
                  onChange={(e) =>
                    setCardDraft((prev) => ({ ...prev, title: e.target.value }))
                  }
                  placeholder={`Enter ${cardNoun.toLowerCase()} title`}
                  className="admin-input"
                />
              </div>

              {hasSubtitle && (
                <div>
                  <label className="admin-label">
                    Subtitle <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={cardDraft.subtitle || ''}
                    onChange={(e) =>
                      setCardDraft((prev) => ({ ...prev, subtitle: e.target.value }))
                    }
                    placeholder="e.g., State & Central Departments, PSUs..."
                    className="admin-input"
                  />
                </div>
              )}

              <div>
                <label className="admin-label">
                  Description <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={3}
                  value={cardDraft.description}
                  onChange={(e) =>
                    setCardDraft((prev) => ({ ...prev, description: e.target.value }))
                  }
                  placeholder="Describe this offering clearly..."
                  className="admin-textarea"
                />
              </div>

              {/* Icon Selector */}
              <div>
                <label className="admin-label mb-2">Select Icon</label>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                  {iconOptions.map((option) => {
                    const OptionIcon = option.Icon;
                    const selected = cardDraft.icon === option.key;
                    return (
                      <button
                        key={option.key}
                        type="button"
                        onClick={() =>
                          setCardDraft((prev) => ({ ...prev, icon: option.key }))
                        }
                        className={`flex items-center gap-2 px-2.5 py-2 rounded-lg border text-xs font-medium text-left transition-colors ${
                          selected
                            ? 'bg-primary text-white border-primary shadow-sm'
                            : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        <OptionIcon className="w-4 h-4 flex-shrink-0" />
                        <span className="truncate">{option.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Feature Tags Editor (Industries We Serve) */}
              {hasFeatures && (
                <div className="space-y-2.5">
                  <label className="admin-label mb-0">Feature Tags</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newTagInput}
                      onChange={(e) => setNewTagInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddFeatureTag();
                        }
                      }}
                      placeholder="Add feature tag (e.g., GeM Portal Compliance)"
                      className="admin-input flex-1"
                    />
                    <button
                      type="button"
                      onClick={handleAddFeatureTag}
                      className="admin-btn-soft px-3.5 py-2"
                    >
                      <Tag className="w-3.5 h-3.5" /> Add
                    </button>
                  </div>

                  {(cardDraft.features || []).length > 0 && (
                    <div className="space-y-2 pt-1">
                      {(cardDraft.features || []).map((tag, tIdx) => (
                        <div key={tIdx} className="flex items-center gap-2">
                          <input
                            type="text"
                            value={tag}
                            onChange={(e) => handleEditFeatureTag(tIdx, e.target.value)}
                            className="admin-input py-1.5 text-xs sm:text-sm bg-slate-50 flex-1"
                          />
                          <button
                            type="button"
                            onClick={() => handleRemoveFeatureTag(tIdx)}
                            className="admin-btn-danger p-1.5"
                            title="Remove tag"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-100">
                <div>
                  <label className="admin-label text-xs">Display Order</label>
                  <input
                    type="number"
                    min="1"
                    value={cardDraft.order}
                    onChange={(e) =>
                      setCardDraft((prev) => ({
                        ...prev,
                        order: e.target.value,
                      }))
                    }
                    className="admin-input"
                  />
                </div>
                <div className="flex items-center pt-5">
                  <label className="inline-flex items-center gap-2.5 cursor-pointer text-sm font-semibold text-slate-700">
                    <input
                      type="checkbox"
                      checked={Boolean(cardDraft.isActive)}
                      onChange={(e) =>
                        setCardDraft((prev) => ({ ...prev, isActive: e.target.checked }))
                      }
                      className="w-4 h-4 accent-primary rounded"
                    />
                    <span>Show on public website</span>
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button type="button" onClick={closeModal} className="admin-btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="admin-btn-primary px-5">
                  {editingIndex !== null ? `Update ${cardNoun}` : `Add ${cardNoun}`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
