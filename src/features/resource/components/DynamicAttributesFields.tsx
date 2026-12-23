'use client';

import { AttributeSchemaField } from '../types';

interface DynamicAttributesFieldsProps {
  fields: AttributeSchemaField[];
  values: Record<string, unknown>;
  onChange: (key: string, value: unknown) => void;
  resourceTypeName?: string;
}

export function DynamicAttributesFields({
  fields,
  values,
  onChange,
  resourceTypeName,
}: DynamicAttributesFieldsProps) {
  if (fields.length === 0) {
    return null;
  }

  const selectAndInputFields = fields.filter(field => field.type !== 'boolean');
  const booleanFields = fields.filter(field => field.type === 'boolean');

  return (
    <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 sm:p-5 space-y-4">
      <div>
        <h4 className="text-[14px] font-extrabold text-[#0F172A]">
          Thuộc tính chi tiết
          {resourceTypeName ? ` · ${resourceTypeName}` : ''}
        </h4>
        <p className="text-[12.5px] text-[#64748B] mt-0.5">
          Các thông số hiển thị giúp khách dễ lọc và chọn đúng sân hoặc phòng phù hợp.
        </p>
      </div>

      {selectAndInputFields.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {selectAndInputFields.map(field => {
            const inputId = `resource-attr-${field.key}`;
            const rawVal = values[field.key];
            const stringVal =
              rawVal === null || rawVal === undefined ? '' : String(rawVal);

            return (
              <div key={field.key}>
                <label
                  htmlFor={inputId}
                  className="block text-[13px] font-semibold text-[#0F172A] mb-1.5"
                >
                  {field.label}
                  {field.required && <span className="text-[#DC2626]"> *</span>}
                </label>

                {field.type === 'select' && field.options && field.options.length > 0 ? (
                  <select
                    id={inputId}
                    value={stringVal}
                    onChange={e => onChange(field.key, e.target.value)}
                    className="w-full h-[42px] rounded-xl px-3.5 border border-[#CBD5E1] bg-white text-[13.5px] text-[#0F172A] transition-all focus:outline-none focus:border-[#329DD2] focus:ring-4 focus:ring-[#329DD2]/15 cursor-pointer"
                  >
                    <option value="">— Chọn {field.label.toLowerCase()} —</option>
                    {field.options.map(option => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    id={inputId}
                    type={field.type === 'number' ? 'number' : 'text'}
                    value={stringVal}
                    placeholder={field.placeholder ?? `Nhập ${field.label.toLowerCase()}`}
                    onChange={e => onChange(field.key, e.target.value)}
                    className="w-full h-[42px] rounded-xl px-3.5 border border-[#CBD5E1] bg-white text-[13.5px] text-[#0F172A] placeholder:text-[#94A3B8] transition-all focus:outline-none focus:border-[#329DD2] focus:ring-4 focus:ring-[#329DD2]/15"
                  />
                )}
              </div>
            );
          })}
        </div>
      )}

      {booleanFields.length > 0 && (
        <div className="flex flex-wrap gap-2.5">
          {booleanFields.map(field => {
            const checked = Boolean(values[field.key]);
            return (
              <label
                key={field.key}
                className={`inline-flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-[13px] font-semibold transition-all cursor-pointer select-none ${
                  checked
                    ? 'border-[#329DD2] bg-[#EAF6FC] text-[#1E7EB0]'
                    : 'border-[#E2E8F0] bg-white text-[#475569] hover:border-[#CBD5E1]'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={e => onChange(field.key, e.target.checked)}
                  className="h-4 w-4 rounded accent-[#329DD2] cursor-pointer"
                />
                <span>{field.label}</span>
              </label>
            );
          })}
        </div>
      )}
    </div>
  );
}
