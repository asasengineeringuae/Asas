'use client';

import {adminText} from '@/lib/admin/translate';
import {useMemo, useState} from 'react';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
import MediaPicker from '@/components/admin/media/MediaPicker';
import GalleryMediaEditor from '@/components/admin/media/GalleryMediaEditor';
import RelationPicker from '@/components/admin/ui/RelationPicker';
import TranslationTabs from '@/components/admin/ui/TranslationTabs';
import TagListField from '@/components/admin/fields/TagListField';
import RepeaterField from '@/components/admin/fields/RepeaterField';
import {useToast} from '@/components/admin/ui/ToastProvider';
import {
  FormButton,
  FormInput,
  FormSelect,
  FormTextarea,
} from '@/components/admin/ui/form/FormControls';
import {
  blankItem,
  draftToPayload,
  formatFileSize,
  getValue,
  groupFieldsBySection,
  partitionTranslationFields,
  prepareDraft,
  setValue,
  toFieldValue,
} from '@/components/admin/collection-form-utils';

export default function CollectionItemForm({
  resource,
  fields = [],
  initialItem = null,
  canWrite = false,
  createDefaults = {},
  listHref,
  mode = 'edit',
}) {
  const router = useRouter();
  const {toast} = useToast();
  const writable = Boolean(canWrite);
  const [draft, setDraft] = useState(() =>
    prepareDraft(
      mode === 'create' || !initialItem ? blankItem(fields, createDefaults) : initialItem,
      fields,
    ),
  );
  const [rawJson, setRawJson] = useState(() =>
    JSON.stringify(
      mode === 'create' || !initialItem ? blankItem(fields, createDefaults) : initialItem,
      null,
      2,
    ),
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const pinnedFields = useMemo(() => fields.filter((field) => field.alwaysVisible), [fields]);
  const tabFields = useMemo(() => fields.filter((field) => !field.alwaysVisible), [fields]);
  const useSections = useMemo(() => tabFields.some((field) => field.section), [tabFields]);
  const sectionGroups = useMemo(() => groupFieldsBySection(tabFields), [tabFields]);
  const translationGroups = useMemo(() => partitionTranslationFields(tabFields), [tabFields]);
  const hasTranslations =
    !useSections &&
    (translationGroups.enFields.length > 0 || translationGroups.arFields.length > 0);

  function setField(key, value) {
    setDraft((current) => setValue(current || {}, key, value));
  }

  async function onSave(event) {
    event?.preventDefault?.();
    if (!writable) return;
    setSaving(true);
    setError('');
    try {
      const payload = draftToPayload(draft, fields);
      const res = await fetch('/api/admin/content', {
        method: 'PUT',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({resource, item: payload}),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Save failed');
      toast({title: 'Saved', variant: 'success'});
      router.push(listHref);
      router.refresh();
    } catch (err) {
      setError(err.message || 'Save failed');
      toast({title: 'Save failed', description: err.message, variant: 'error'});
    } finally {
      setSaving(false);
    }
  }

  function renderFieldInput(field) {
    const textKey = `__text_${field.key}`;
    const isSpecial = field.type === 'paragraphs' || field.type === 'list' || field.type === 'json';
    const value = isSpecial
      ? draft?.[textKey] ?? toFieldValue(draft, field)
      : toFieldValue(draft, field);
    const disabled = !writable;

    if (field.type === 'checkbox') {
      return (
        <label className="adm-check" style={{marginTop: 0}}>
          <input
            type="checkbox"
            checked={Boolean(getValue(draft, field.key))}
            onChange={(e) => setField(field.key, e.target.checked)}
            disabled={disabled}
          />
          {adminText(field.label)}
        </label>
      );
    }

    if (field.type === 'select') {
      return (
        <FormSelect
          id={`f-${field.key}`}
          label={field.label}
          value={value}
          options={field.options || []}
          disabled={disabled}
          onChange={(next) => setField(field.key, next)}
        />
      );
    }

    if (field.type === 'relations') {
      const selected = getValue(draft, field.key);
      return (
        <RelationPicker
          label={adminText(field.label)}
          value={Array.isArray(selected) ? selected : []}
          options={field.options || []}
          onChange={(next) => setField(field.key, next)}
          disabled={disabled}
          placeholder={adminText(field.placeholder || 'Search…')}
        />
      );
    }

    if (field.type === 'image' || field.type === 'media') {
      const focalKey = field.focalKey || (field.type === 'image' ? `${field.key}Focal` : null);
      return (
        <MediaPicker
          label={adminText(field.label)}
          value={typeof value === 'string' ? value : value == null ? '' : String(value)}
          onChange={(url, item) => {
            setField(field.key, url);
            if (field.sizeKey && item?.size) {
              setField(field.sizeKey, formatFileSize(item.size));
            }
          }}
          mode={field.mode || (field.type === 'media' ? 'DOCUMENT' : 'IMAGE')}
          canWrite={writable}
          enableCrop={field.type === 'image'}
          enableFocal={field.type === 'image' && Boolean(focalKey)}
          focalValue={focalKey ? getValue(draft, focalKey) || '50% 50%' : '50% 50%'}
          onFocalChange={focalKey ? (focal) => setField(focalKey, focal) : undefined}
          cropAspect={field.cropAspect || null}
        />
      );
    }

    if (field.type === 'gallery') {
      const selected = getValue(draft, field.key);
      return (
        <GalleryMediaEditor
          label={adminText(field.label)}
          value={Array.isArray(selected) ? selected : []}
          onChange={(next) => setField(field.key, next)}
          canWrite={writable}
        />
      );
    }

    if (field.type === 'tags') {
      const selected = getValue(draft, field.key);
      return (
        <TagListField
          label={field.label}
          value={Array.isArray(selected) ? selected : []}
          onChange={(next) => setField(field.key, next)}
          disabled={disabled}
          dir={field.dir}
          hint={field.hint}
          pasteHint={field.pasteHint}
          presets={field.presets || []}
          pairValue={field.pairKey ? getValue(draft, field.pairKey) : undefined}
          onCopyFromPair={
            field.pairKey
              ? (pair) => setField(field.key, pair)
              : undefined
          }
          copyLabel={field.copyLabel}
        />
      );
    }

    if (field.type === 'repeater') {
      const selected = getValue(draft, field.key);
      return (
        <RepeaterField
          label={field.label}
          value={Array.isArray(selected) ? selected : []}
          onChange={(next) => setField(field.key, next)}
          disabled={disabled}
          columns={field.columns || []}
          addLabel={field.addLabel}
          hint={field.hint}
        />
      );
    }

    if (
      field.type === 'textarea' ||
      field.type === 'paragraphs' ||
      field.type === 'list' ||
      field.type === 'json'
    ) {
      return (
        <FormTextarea
          id={`f-${field.key}`}
          label={field.label}
          value={value}
          rows={field.rows || (field.type === 'json' ? 10 : 5)}
          dir={field.dir}
          hint={field.hint}
          maxLength={field.maxLength}
          disabled={disabled}
          onChange={(next) => {
            if (isSpecial) setField(textKey, next);
            else setField(field.key, next);
          }}
        />
      );
    }

    return (
      <FormInput
        id={`f-${field.key}`}
        label={field.label}
        type={
          field.type === 'number'
            ? 'number'
            : field.type === 'email'
              ? 'email'
              : field.type === 'url'
                ? 'url'
                : 'text'
        }
        value={value}
        dir={field.dir}
        hint={field.hint}
        maxLength={field.maxLength}
        disabled={disabled}
        onChange={(next) => setField(field.key, next)}
      />
    );
  }

  return (
    <form className="adm-card cif-form" onSubmit={onSave}>
      {error ? (
        <p className="adm-error" style={{margin: '16px 22px 0'}}>
          {adminText(error)}
        </p>
      ) : null}

      <div className="cif-body">
        {pinnedFields.length ? (
          <div className="cms-form-section">
            <h3>{adminText(mode === 'create' ? 'New content' : 'Pinned')}</h3>
            {pinnedFields.map((field) => (
              <div key={field.key}>{renderFieldInput(field)}</div>
            ))}
          </div>
        ) : null}

        {useSections ? (
          sectionGroups.map((section) => (
            <div key={section.id} className="cms-form-section">
              <h3>{adminText(section.label)}</h3>
              <p className="cms-form-section-desc">
                {adminText('Leave override fields empty to keep the current automatic page content.')}
              </p>
              {section.fields.map((field) => (
                <div key={field.key}>{renderFieldInput(field)}</div>
              ))}
            </div>
          ))
        ) : (
          <div className="cms-form-section">
            <h3>{adminText(mode === 'create' ? 'New content' : 'Content')}</h3>
            <p className="cms-form-section-desc">
              {adminText('Update the fields for this record. Required fields are marked in the form.')}
            </p>
            {hasTranslations ? (
              <TranslationTabs
                enFields={translationGroups.enFields}
                arFields={translationGroups.arFields}
                generalFields={translationGroups.generalFields}
                values={draft}
                renderField={renderFieldInput}
              />
            ) : (
              translationGroups.generalFields.map((field) => (
                <div key={field.key}>{renderFieldInput(field)}</div>
              ))
            )}
          </div>
        )}

        <details
          className="adm-advanced-json"
          onToggle={(e) => {
            if (e.currentTarget.open) {
              try {
                setRawJson(JSON.stringify(draftToPayload(draft, fields), null, 2));
              } catch {
                setRawJson(JSON.stringify(draft, null, 2));
              }
            }
          }}
        >
          <summary>{adminText('Developer tools')}</summary>
          <p className="adm-section-help">
            {adminText('For technical support only. Normal editors can ignore this section.')}
          </p>
          <div className="adm-field" style={{marginTop: 12}}>
            <label htmlFor="raw-json">{adminText('Raw data')}</label>
            <textarea
              id="raw-json"
              value={rawJson}
              onChange={(e) => setRawJson(e.target.value)}
              rows={14}
              disabled={!writable}
              style={{
                fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                fontSize: 12,
              }}
            />
            {writable ? (
              <button
                type="button"
                className="adm-btn-ghost"
                style={{marginTop: 8}}
                onClick={() => {
                  try {
                    const parsed = JSON.parse(rawJson);
                    setDraft(prepareDraft(parsed, fields));
                  } catch (err) {
                    setError(err.message || 'Invalid JSON');
                  }
                }}
              >
                {adminText('Apply JSON to fields')}
              </button>
            ) : null}
          </div>
        </details>
      </div>

      <div className="cif-foot">
        <Link className="fk-btn ghost" href={listHref}>
          {adminText('Cancel')}
        </Link>
        {writable ? (
          <FormButton type="submit" variant="primary" loading={saving}>
            {adminText('Save')}
          </FormButton>
        ) : null}
      </div>
    </form>
  );
}
