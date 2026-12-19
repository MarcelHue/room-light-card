/** Script fields as HA describes them for the script's own service (`hass.services.script.<object_id>`). */
export function scriptFields(hass, entityId) {
  const objectId = entityId.split('.')[1];
  return hass.services?.script?.[objectId]?.fields ?? {};
}

const optionLabel = (value) => String(value).replaceAll('_', ' ');

/**
 * A script whose only input is one select field can be started with one tap per option.
 * @returns {{ fieldName: string, options: {value: string, label: string}[] } | undefined}
 */
export function singleSelectField(fields) {
  const entries = Object.entries(fields);
  if (entries.length !== 1) {
    return undefined;
  }
  const [fieldName, field] = entries[0];
  const options = field.selector?.select?.options;
  if (!Array.isArray(options) || options.length === 0) {
    return undefined;
  }
  return {
    fieldName,
    options: options.map((option) => (typeof option === 'object'
      ? { value: option.value, label: option.label ?? optionLabel(option.value) }
      : { value: option, label: optionLabel(option) })),
  };
}

/** ha-form schema for all fields of a script; used when one tap per option is not enough. */
export function fieldsSchema(fields) {
  return Object.entries(fields).map(([name, field]) => ({
    name,
    required: Boolean(field.required),
    selector: field.selector ?? { text: {} },
    default: field.default,
  }));
}

/** Defaults of all fields, so a script with defaults runs as configured when the user changes nothing. */
export function fieldDefaults(fields) {
  return Object.fromEntries(
    Object.entries(fields)
      .filter(([, field]) => field.default !== undefined)
      .map(([name, field]) => [name, field.default]),
  );
}
