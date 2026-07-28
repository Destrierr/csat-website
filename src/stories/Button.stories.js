import React, { useState } from "react";
import { fn } from "storybook/test";
import { PlusIcon } from "@heroicons/react/24/outline";
import Button from "../components/button/Button";

export default {
  title: "Components/Button",
  component: Button,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "Button komponen utama berbasis motion dengan varian `primary`, `secondary`, `tertiary`, size `large|medium|small`, dukungan icon-only, loading, disabled, visualState (`default|hover|focus|disabled|loading`), dan fallback label `children ?? text`.",
      },
    },
  },
  tags: ["autodocs"],
  args: {
    text: "Button",
    variant: "primary",
    size: "medium",
    onClick: fn(),
  },
  argTypes: {
    variant: {
      control: "radio",
      options: ["primary", "secondary", "tertiary"],
      description: "Varian visual tombol.",
      table: {
        category: "Appearance",
        defaultValue: { summary: "primary" },
      },
    },
    size: {
      control: "radio",
      options: ["large", "medium", "small"],
      description: "Ukuran tombol.",
      table: {
        category: "Appearance",
        defaultValue: { summary: "medium" },
      },
    },
    visualState: {
      control: "radio",
      options: ["default", "hover", "focus", "disabled", "loading"],
      description:
        "State visual untuk preview desain. `disabled/loading` di sini akan membuat tombol non-interaktif seperti prop aslinya.",
      table: {
        category: "State",
        defaultValue: { summary: "default" },
      },
    },
    iconOnly: {
      control: "boolean",
      description: "Mode icon-only. Gunakan bersama prop `icon` dan `aria-label`.",
      table: { category: "Content", defaultValue: { summary: "false" } },
    },
    loading: {
      control: "boolean",
      description: "Menampilkan spinner dan menonaktifkan interaksi.",
      table: { category: "State", defaultValue: { summary: "false" } },
    },
    disabled: {
      control: "boolean",
      description: "Menonaktifkan tombol.",
      table: { category: "State", defaultValue: { summary: "false" } },
    },
    text: {
      control: "text",
      description: "Label tombol saat `children` tidak diberikan.",
      table: { category: "Content", defaultValue: { summary: "Button" } },
    },
    children: {
      control: "text",
      description: "Konten tombol. Jika ada, akan override `text`.",
      table: { category: "Content" },
    },
    icon: {
      control: false,
      description: "Ikon untuk mode `iconOnly`.",
      table: { category: "Icons" },
    },
    leftIcon: {
      control: false,
      description: "Ikon sisi kiri untuk mode label.",
      table: { category: "Icons" },
    },
    rightIcon: {
      control: false,
      description: "Ikon sisi kanan untuk mode label.",
      table: { category: "Icons" },
    },
    className: {
      control: "text",
      description: "Class tambahan untuk custom style.",
      table: { category: "Appearance" },
    },
    type: {
      control: "radio",
      options: ["button", "submit", "reset"],
      description: "Tipe native button HTML.",
      table: {
        category: "Behavior",
        defaultValue: { summary: "button" },
      },
    },
    onClick: {
      action: "click",
      description: "Handler klik tombol.",
      table: { category: "Events" },
    },
  },
};

export const Playground = {
  args:{
    size:"small",
    visualState:"focus"
  }
};

export const Primary = {
  args: {
    variant: "primary",
    text: "Primary Button",
  },
};

export const Secondary = {
  args: {
    variant: "secondary",
    text: "Secondary Button",
  },
};

export const Tertiary = {
  args: {
    variant: "tertiary",
    text: "Tertiary Button",
  },
};

export const IconOnly = {
  args: {
    variant: "primary",
    iconOnly: true,
    icon: PlusIcon,
    "aria-label": "Tambah data",
  },
};

export const WithLeftRightIcons = {
  args: {
    variant: "primary",
    text: "Button",
    leftIcon: PlusIcon,
    rightIcon: PlusIcon,
  },
};

export const Loading = {
  args: {
    loading: true,
    text: "Loading",
  },
};

export const Disabled = {
  args: {
    disabled: true,
    text: "Disabled",
  },
};

export const Large = {
  args: {
    size: "large",
    text: "Large Button",
  },
};

export const Medium = {
  args: {
    size: "medium",
    text: "Medium Button",
  },
};

export const Small = {
  args: {
    size: "small",
    text: "Small Button",
  },
};

export const HoverState = {
  args: {
    text: "Hover State",
    visualState: "hover",
  },
};

export const FocusState = {
  args: {
    text: "Focus State",
    visualState: "focus",
  },
};