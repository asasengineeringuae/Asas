'use client';

import {adminText} from '@/lib/admin/translate';

export function FormField({
  id,
  label,
  required = false,
  hint,
  error,
  children,
  className = '',
}) {
  return (
    <div className={`fk-field${error ? ' is-error' : ''}${className ? ` ${className}` : ''}`}>
      {label ? (
        <div className="fk-label-row">
          <label className="fk-label" htmlFor={id}>
            {typeof label === 'string' ? adminText(label) : label}
          </label>
          {required ? <span className="fk-required">{adminText('Required')}</span> : null}
        </div>
      ) : null}
      {children}
      {error ? <span className="fk-error">{adminText(error)}</span> : null}
      {!error && hint ? <span className="fk-hint">{adminText(hint)}</span> : null}
    </div>
  );
}

export function FormInput({
  id,
  label,
  required,
  hint,
  error,
  maxLength,
  value,
  onChange,
  type = 'text',
  dir,
  disabled,
  readOnly,
  placeholder,
  prefix,
  suffix,
  ...rest
}) {
  const count = maxLength != null ? String(value || '').length : null;
  const control = (
    <input
      id={id}
      className="fk-control"
      type={type}
      value={value ?? ''}
      dir={dir}
      disabled={disabled}
      readOnly={readOnly}
      placeholder={placeholder ? adminText(placeholder) : undefined}
      maxLength={maxLength}
      onChange={(e) => onChange?.(e.target.value, e)}
      aria-invalid={Boolean(error)}
      {...rest}
    />
  );

  return (
    <FormField id={id} label={label} required={required} hint={hint} error={error}>
      {prefix || suffix ? (
        <div className="fk-affix">
          {prefix || null}
          {control}
          {suffix || null}
        </div>
      ) : (
        control
      )}
      {count != null ? (
        <span className="fk-counter">
          {count}/{maxLength}
        </span>
      ) : null}
    </FormField>
  );
}

export function FormTextarea({
  id,
  label,
  required,
  hint,
  error,
  maxLength,
  value,
  onChange,
  rows = 5,
  dir,
  disabled,
  readOnly,
  placeholder,
  ...rest
}) {
  const count = maxLength != null ? String(value || '').length : null;
  return (
    <FormField id={id} label={label} required={required} hint={hint} error={error}>
      <textarea
        id={id}
        className="fk-textarea"
        value={value ?? ''}
        rows={rows}
        dir={dir}
        disabled={disabled}
        readOnly={readOnly}
        placeholder={placeholder ? adminText(placeholder) : undefined}
        maxLength={maxLength}
        onChange={(e) => onChange?.(e.target.value, e)}
        aria-invalid={Boolean(error)}
        {...rest}
      />
      {count != null ? (
        <span className="fk-counter">
          {count}/{maxLength}
        </span>
      ) : null}
    </FormField>
  );
}

export function FormSelect({
  id,
  label,
  required,
  hint,
  error,
  value,
  onChange,
  options = [],
  disabled,
  ...rest
}) {
  return (
    <FormField id={id} label={label} required={required} hint={hint} error={error}>
      <select
        id={id}
        className="fk-select"
        value={value ?? ''}
        disabled={disabled}
        onChange={(e) => onChange?.(e.target.value, e)}
        aria-invalid={Boolean(error)}
        {...rest}
      >
        {options.map((opt) => (
          <option key={String(opt.value)} value={opt.value}>
            {adminText(opt.label)}
          </option>
        ))}
      </select>
    </FormField>
  );
}

export function FormToggle({checked, onChange, disabled, label, id}) {
  return (
    <label className="adm-switch" htmlFor={id}>
      <button
        id={id}
        type="button"
        role="switch"
        className={`fk-switch${checked ? ' is-on' : ''}`}
        aria-checked={Boolean(checked)}
        disabled={disabled}
        onClick={() => onChange?.(!checked)}
      >
        <i />
      </button>
      {label ? <span>{adminText(label)}</span> : null}
    </label>
  );
}

export function FormButton({
  children,
  variant = 'secondary',
  size = 'md',
  loading = false,
  disabled,
  type = 'button',
  className = '',
  ...rest
}) {
  const classes = [
    'fk-btn',
    variant === 'primary' ? 'primary' : '',
    variant === 'ghost' ? 'ghost' : '',
    variant === 'danger' ? 'danger' : '',
    variant === 'icon' ? 'icon' : '',
    size === 'sm' ? 'sm' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button type={type} className={classes} disabled={disabled || loading} {...rest}>
      {loading ? adminText('Saving…') : children}
    </button>
  );
}

export function FormSection({title, description, children}) {
  return (
    <section className="fk-section">
      {title ? <h3>{adminText(title)}</h3> : null}
      {description ? <p>{adminText(description)}</p> : null}
      {children}
    </section>
  );
}

export function FormActionBar({dirty, children}) {
  return (
    <div className="fk-action-bar">
      {dirty ? <span className="fk-dirty">{adminText('Unsaved changes')}</span> : null}
      <span className="spacer" />
      {children}
    </div>
  );
}
