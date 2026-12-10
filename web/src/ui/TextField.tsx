import type { InputHTMLAttributes, Ref } from "react";

type TextFieldProps = {
  id: string;
  testIdPrefix: string;
  label: string;
  help?: string;
  error?: string;
  inputRef?: Ref<HTMLInputElement>;
} & InputHTMLAttributes<HTMLInputElement>;

export function TextField(props: TextFieldProps) {
  void props;
  return null;
}
