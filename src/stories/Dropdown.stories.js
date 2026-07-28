import React, { useState } from "react";
import {
  ChatBubbleLeftRightIcon,
  PhoneIcon,
  StarIcon,
} from "@heroicons/react/24/outline";
import Dropdown from "../components/dropdown/Dropdown";

export default {
  title: "Components/Dropdown",
  component: Dropdown,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "Dropdown reusable dengan 2 mode: `default` (single select) dan `panel` (opsi dengan checkbox). Mendukung controlled/uncontrolled, helper text dinamis, icon kiri/kanan, custom trigger, serta pencarian. Catatan: varian `panel` selalu menampilkan search input (`searchable` otomatis aktif).",
      },
    },
  },
  tags: ["autodocs"],
  args: {
    width: "320px",
    placeholder: "Pilih kategori",
    options: [
      { value: "belanja", label: "Belanja" },
      { value: "kerjaan", label: "Kerjaan" },
      { value: "pribadi", label: "Pribadi" },
      { value: "meeting", label: "Meeting" },
      { value: "travel", label: "Travel" },
    ],
  },
  argTypes: {
    variant: {
      control: "radio",
      options: ["default", "panel"],
      description: "Varian dropdown: default (input) atau panel (button + checkbox).",
      table: { category: "Appearance" },
    },
    width: {
      control: "text",
      description: "Lebar komponen (contoh: 320px, 100%).",
      table: { category: "Appearance" },
    },
    className: {
      control: "text",
      description: "Class tambahan untuk root wrapper dropdown.",
      table: { category: "Appearance" },
    },
    placeholder: {
      control: "text",
      description: "Placeholder trigger input/button.",
      table: { category: "Content" },
    },
    helperText: {
      control: "text",
      description: "Helper text default (muncul saat hover/focus sesuai state).",
      table: { category: "Content" },
    },
    hoverHelperText: {
      control: "text",
      description: "Helper text saat hover.",
      table: { category: "Content" },
    },
    focusHelperText: {
      control: "text",
      description: "Helper text saat focus/open.",
      table: { category: "Content" },
    },
    disabledHelperText: {
      control: "text",
      description: "Helper text saat disabled.",
      table: { category: "Content" },
    },
    helperTextClassName: {
      control: "text",
      description: "Class tambahan untuk helper text.",
      table: { category: "Content" },
    },
    options: {
      control: "object",
      description:
        "Daftar opsi: `{ value, label, icon?, disabled? }`. `value` harus unik.",
      table: {
        category: "Data",
        type: { summary: "Array<{ value: any; label: string; icon?: Component; disabled?: boolean }>" },
      },
    },
    searchable: {
      control: "boolean",
      description:
        "Aktifkan input pencarian di list menu untuk varian `default`. Pada varian `panel`, search input selalu aktif.",
      table: { category: "Behavior" },
    },
    searchPlaceholder: {
      control: "text",
      description: "Placeholder untuk input pencarian.",
      table: { category: "Behavior", defaultValue: { summary: "Search" } },
    },
    disabled: {
      control: "boolean",
      description: "Nonaktifkan interaksi dropdown.",
      table: { category: "State" },
    },
    value: {
      control: "text",
      description: "Nilai terpilih untuk mode controlled.",
      table: { category: "State", type: { summary: "any" } },
    },
    defaultValue: {
      control: "text",
      description: "Nilai awal untuk mode uncontrolled.",
      table: { category: "State", type: { summary: "any" } },
    },
    leftIcon: {
      control: false,
      description: "Komponen icon di sisi kiri trigger.",
      table: { category: "Slots" },
    },
    rightIcon: {
      control: false,
      description: "Komponen icon di sisi kanan trigger.",
      table: { category: "Slots" },
    },
    renderTrigger: {
      control: false,
      description:
        "Custom renderer trigger. Signature: `({ disabled, isOpen, selectedOption, toggle }) => ReactNode`.",
      table: { category: "Slots", type: { summary: "function" } },
    },
    id: {
      control: "text",
      description: "ID trigger input/button. Otomatis bila tidak diisi.",
      table: { category: "Accessibility" },
    },
    onChange: {
      action: "change",
      description:
        "Callback saat pilihan berubah: `(option | null, event)`. Pada varian panel, klik item yang sedang terpilih akan mengirim `null` (unselect).",
      table: { category: "Events" },
    },
  },
};

const defaultOptions = [
  { value: "belanja", label: "Belanja" },
  { value: "kerjaan", label: "Kerjaan" },
  { value: "pribadi", label: "Pribadi" },
  { value: "meeting", label: "Meeting" },
  { value: "travel", label: "Travel" },
];

export const Playground = {};

export const Default = {
  parameters: {
    docs: {
      description: {
        story: "Varian default untuk pemilihan 1 nilai.",
      },
    },
  },
  args: {
    id: "storybook-dropdown-default",
    placeholder: "Pilih kategori",
    helperText: "Contoh dropdown standar",
    options: defaultOptions,
  },
};

export const Selected = {
  parameters: {
    docs: {
      description: {
        story: "Uncontrolled dropdown dengan `defaultValue` aktif.",
      },
    },
  },
  args: {
    id: "storybook-dropdown-selected",
    placeholder: "Pilih kategori",
    helperText: "Dropdown dengan nilai awal",
    options: defaultOptions,
    defaultValue: "kerjaan",
  },
};

export const Searchable = {
  parameters: {
    docs: {
      description: {
        story: "Dropdown default dengan fitur pencarian saat mengetik.",
      },
    },
  },
  args: {
    id: "storybook-dropdown-searchable",
    placeholder: "Cari kategori",
    helperText: "Gunakan input untuk mencari opsi",
    options: defaultOptions,
    searchable: true,
    searchPlaceholder: "Cari data",
  },
};

export const Panel = {
  parameters: {
    docs: {
      description: {
        story:
          "Varian panel dengan indikator checkbox. Klik opsi yang sama untuk unselect.",
      },
    },
  },
  args: {
    id: "storybook-dropdown-panel",
    variant: "panel",
    placeholder: "Pilih banyak data",
    helperText: "Panel variant dengan checkbox",
    options: defaultOptions,
    searchable: true,
    defaultValue: "pribadi",
  },
};

export const WithIcons = {
  parameters: {
    docs: {
      description: {
        story: "Contoh opsi dengan icon serta trigger icon kiri/kanan.",
      },
    },
  },
  args: {
    id: "storybook-dropdown-with-icons",
    placeholder: "Pilih aksi",
    leftIcon: StarIcon,
    rightIcon: PhoneIcon,
    options: [
      { value: "chat", label: "Chat Baru", icon: ChatBubbleLeftRightIcon },
      { value: "call", label: "Panggilan", icon: PhoneIcon },
      { value: "favorite", label: "Favorit", icon: StarIcon },
    ],
  },
};

export const Disabled = {
  parameters: {
    docs: {
      description: {
        story: "State disabled beserta helper text khusus.",
      },
    },
  },
  args: {
    id: "storybook-dropdown-disabled",
    disabled: true,
    helperText: "Helper default",
    disabledHelperText: "Dropdown sedang nonaktif",
    defaultValue: "meeting",
    options: defaultOptions,
  },
};

export const Controlled = {
  parameters: {
    docs: {
      description: {
        story:
          "Contoh controlled mode menggunakan `value` dan `onChange` dari parent state.",
      },
    },
  },
  render: (args) => {
    const [value, setValue] = useState("kerjaan");

    return React.createElement(
      "div",
      { style: { width: "320px" } },
      React.createElement(Dropdown, {
        ...args,
        value,
        onChange: (option, event) => {
          setValue(option?.value);
          args.onChange?.(option, event);
        },
      }),
      React.createElement(
        "p",
        { style: { marginTop: 8, fontSize: 12, color: "var(--text-medium-emphasis)" } },
        `Nilai terpilih: ${value || "-"}`,
      ),
    );
  },
  args: {
    id: "storybook-dropdown-controlled",
    helperText: "Controlled dropdown",
    options: defaultOptions,
  },
};
