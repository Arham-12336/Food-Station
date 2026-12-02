'use client';

import type { Branch } from '@food/shared';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface BranchSelectProps {
  id: string;
  branches: Branch[];
  value: string;
  onChange: (branchId: string) => void;
}

export function BranchSelect({
  id,
  branches,
  value,
  onChange,
}: BranchSelectProps) {
  const items = branches.map((branch) => ({
    value: branch.id,
    label: branch.name,
  }));

  return (
    <Select
      items={items}
      value={value || null}
      onValueChange={(branchId) => onChange(branchId ?? '')}
    >
      <SelectTrigger id={id} className="w-full">
        <SelectValue placeholder="Choose a branch" />
      </SelectTrigger>
      <SelectContent>
        {items.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
