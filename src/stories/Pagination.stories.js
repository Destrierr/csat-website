import React, { useState } from "react";
import Pagination from "../components/pagination/Pagination";

export default {
  title: "Components/Pagination",
  component: Pagination,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Pagination komponen navigasi halaman dengan tombol first/prev/next/last, nomor halaman, controlled/uncontrolled state, dan aksesibilitas `aria-current`.",
      },
    },
  },
  tags: ["autodocs"],
  args: {
    totalPages: 5,
    defaultCurrentPage: 3,
    showFirstLast: true,
    visualState: "default",
  },
  argTypes: {
    totalPages: {
      control: { type: "number", min: 1, step: 1 },
      description: "Jumlah total halaman.",
      table: { category: "Data", defaultValue: { summary: "1" } },
    },
    currentPage: {
      control: { type: "number", min: 1, step: 1 },
      description: "Halaman aktif untuk controlled mode.",
      table: { category: "State" },
    },
    defaultCurrentPage: {
      control: { type: "number", min: 1, step: 1 },
      description: "Halaman awal untuk uncontrolled mode.",
      table: { category: "State", defaultValue: { summary: "1" } },
    },
    showFirstLast: {
      control: "boolean",
      description: "Tampilkan tombol halaman pertama dan terakhir.",
      table: { category: "Behavior", defaultValue: { summary: "true" } },
    },
    disabled: {
      control: "boolean",
      description: "Nonaktifkan seluruh navigasi.",
      table: { category: "State", defaultValue: { summary: "false" } },
    },
    className: {
      control: "text",
      description: "Class tambahan untuk root pagination.",
      table: { category: "Appearance" },
    },
    visualState: {
      control: { type: "select" },
      options: ["default", "hover", "focus", "disabled", "active"],
      description: "State visual untuk preview story.",
      table: { category: "Appearance", defaultValue: { summary: "default" } },
    },
    onPageChange: {
      action: "page-change",
      description: "Callback saat halaman berubah.",
      table: { category: "Events" },
    },
  },
};

export const Playground = {};

const stateRows = [
  { label: "Normal", visualState: "default" },
  { label: "Hover", visualState: "hover" },
  { label: "Focus", visualState: "focus" },
  { label: "Disabled", visualState: "disabled" },
];

export const States = {
  render: (args) =>
    React.createElement(
      "div",
      {
        style: {
          display: "grid",
          gap: 16,
          maxWidth: 760,
          padding: 20,
          border: "1px solid color-mix(in srgb, var(--color-neutral-200) 80%, transparent)",
          borderRadius: 24,
          background:
            "linear-gradient(180deg, color-mix(in srgb, var(--color-surface-default) 96%, white 4%), var(--color-surface-default))",
          boxShadow: "0 18px 48px color-mix(in srgb, var(--color-neutral-900) 10%, transparent)",
        },
      },
      stateRows.map((row) =>
        React.createElement(
          "div",
          {
            key: row.label,
            style: {
              display: "grid",
              gridTemplateColumns: "96px minmax(0, 1fr)",
              alignItems: "center",
              gap: 16,
              padding: "14px 16px",
              borderRadius: 18,
              background: "color-mix(in srgb, var(--color-surface-default) 92%, var(--color-primary-50) 8%)",
            },
          },
          React.createElement(
            "div",
            {
              style: {
                fontSize: 12,
                fontWeight: 700,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                color: "var(--text-medium-emphasis)",
              },
            },
            row.label,
          ),
          React.createElement(Pagination, {
            ...args,
            totalPages: 5,
            defaultCurrentPage: 3,
            showFirstLast: true,
            visualState: row.visualState,
            disabled: row.visualState === "disabled",
          }),
        ),
      ),
    ),
  args: {
    totalPages: 5,
    defaultCurrentPage: 3,
    showFirstLast: true,
  },
};

export const Default = {
  args: {
    totalPages: 5,
    defaultCurrentPage: 3,
  },
};

export const FirstPage = {
  args: {
    totalPages: 5,
    defaultCurrentPage: 1,
  },
};

export const LastPage = {
  args: {
    totalPages: 5,
    defaultCurrentPage: 5,
  },
};

export const Disabled = {
  args: {
    totalPages: 5,
    defaultCurrentPage: 3,
    disabled: true,
  },
};

export const Controlled = {
  render: (args) => {
    const [page, setPage] = useState(2);

    return React.createElement(
      "div",
      { style: { display: "grid", gap: 12, justifyItems: "center" } },
      React.createElement(Pagination, {
        ...args,
        currentPage: page,
        onPageChange: (nextPage) => {
          setPage(nextPage);
          args.onPageChange?.(nextPage);
        },
      }),
      React.createElement(
        "p",
        { style: { margin: 0, color: "var(--text-medium-emphasis)" } },
        `Current page: ${page}`,
      ),
    );
  },
  args: {
    totalPages: 5,
    showFirstLast: true,
  },
};
