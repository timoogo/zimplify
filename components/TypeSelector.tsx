"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function TypeSelector({ onChange }: { onChange: (code: string) => void }) {
  const defaultType = `
type User = {
  name: string;
  age: number;
}
`;

  const genericType = `
type Generic<T> = {
  [key: string]: T;
}
`;

  const typeFindTypeGeneric = `
type FindType<A> = A extends string | number | boolean ? A : A extends Array<infer Inner> ? FindType<Inner> : never;
`;

  return (
    <Select
      onValueChange={(value) => {
        if (value === "default") {
          onChange(defaultType.trim());
        } else if (value === "generic") {
          onChange(genericType.trim());
        } else if (value === "findTypeGeneric") {
          onChange(typeFindTypeGeneric.trim());
        }
      }}
    >
      <SelectTrigger>
        <SelectValue placeholder="Sélectionnez un type" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="default">Type par défaut</SelectItem>
        <SelectItem value="generic">Type générique</SelectItem>
        <SelectItem value="findTypeGeneric">
          Type générique avec FindType
        </SelectItem>
      </SelectContent>
    </Select>
  );
}
