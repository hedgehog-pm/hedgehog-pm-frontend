import { useState } from "react";
import Select from "../../ui/atoms/select/Select";
import type { TSelectOption } from "../../ui/atoms/select/types";

type Props = {
  label: string;
  options: TSelectOption[];
  value?: string;
  initial?: string;
  onChange?: (value: string) => void;
  name?: string;
  disabled?: boolean;
  required?: boolean;
};

export function ProjectSelect({
  label,
  options,
  value,
  initial,
  onChange,
  name,
  disabled,
  required,
}: Props) {
  const [chosen, setChosen] = useState(initial);
  return (
    <Select
      aria-label={label}
      name={name}
      options={options}
      value={value ?? chosen ?? options[0]?.value}
      required={required}
      isDisabled={disabled}
      isSearchable={options.length > 8}
      noOptionsMessage={() => "Ничего не найдено"}
      placeholder="Выберите значение"
      classNameContainer="projectSelect"
      menuPlacement="auto"
      onChange={(next) => {
        if (typeof next === "string") {
          setChosen(next);
          onChange?.(next);
        }
      }}
    />
  );
}
