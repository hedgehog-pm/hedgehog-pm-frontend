import { useState } from "react";
import dayjs from "dayjs";
import ru from "antd/es/date-picker/locale/ru_RU";
import DatePicker from "../../ui/atoms/datePicker/DatePicker";

type Props = {
  name: string;
  label: string;
  initial?: string | null;
  withTime?: boolean;
  disabled?: boolean;
};

export function ProjectDateField({
  name,
  label,
  initial,
  withTime,
  disabled,
}: Props) {
  const [value, setValue] = useState(() => {
    if (initial) return dayjs(initial);
    return withTime ? dayjs() : null;
  });
  const serialized =
    value && (withTime ? value.toISOString() : value.format("YYYY-MM-DD"));

  return (
    <div className="projectDateField">
      <DatePicker
        aria-label={label}
        value={value}
        onChange={(next) =>
          setValue(Array.isArray(next) ? (next[0] ?? null) : next)
        }
        disabled={disabled}
        allowClear={!withTime}
        showTime={withTime ? { format: "HH:mm" } : false}
        format={withTime ? "DD.MM.YYYY HH:mm" : "DD.MM.YYYY"}
        locale={ru}
        placeholder={withTime ? "Выберите дату и время" : "Выберите дату"}
      />
      <input
        type="hidden"
        name={name}
        value={serialized ?? ""}
        disabled={disabled}
      />
    </div>
  );
}
