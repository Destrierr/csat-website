import React, { useState } from "react";
import {
  BuildingOffice2Icon,
  HomeIcon,
  UserGroupIcon,
  WrenchScrewdriverIcon,
} from "@heroicons/react/24/solid";
import Sidebar from "../components/sidebar/Sidebar";

const guideItems = [
  { key: "home", label: "Placeholder", icon: HomeIcon },
  { key: "overview", label: "Placeholder", icon: HomeIcon },
  { key: "settings", label: "Placeholder", icon: HomeIcon },
  {
    key: "team",
    label: "Placeholder",
    icon: UserGroupIcon,
    children: [
      { key: "team-member", label: "Placeholder" },
      { key: "team-role", label: "Placeholder" },
    ],
  },
];

const enterpriseItems = [
  { key: "dashboard", label: "Dashboard", icon: HomeIcon },
  { key: "organization", label: "Organization", icon: BuildingOffice2Icon },
  {
    key: "workspace",
    label: "Workspace",
    icon: UserGroupIcon,
    children: [
      { key: "workspace-members", label: "Members" },
      { key: "workspace-teams", label: "Teams" },
      { key: "workspace-permissions", label: "Permissions" },
    ],
  },
  { key: "tools", label: "Tools", icon: WrenchScrewdriverIcon },
];

const fullLogoUrl = "https://upload.wikimedia.org/wikipedia/commons/4/44/Microsoft_logo.svg";
const compactLogoUrl = "https://upload.wikimedia.org/wikipedia/commons/4/44/Microsoft_logo.svg";

export default {
  title: "Components/Sidebar",
  component: Sidebar,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Sidebar navigasi dengan style mengikuti guide: active item berwarna primary, item normal abu-abu, support submenu, serta animasi expand/collapse menggunakan Framer Motion.",
      },
    },
  },
  tags: ["autodocs"],
  args: {
    width: "320px",
    collapsedWidth: "92px",
    isCollapsed: false,
    logoSrc: fullLogoUrl,
    collapsedLogoSrc: compactLogoUrl,
    items: guideItems,
    defaultActiveKey: "home",
    defaultExpandedKeys: ["team"],
  },
  argTypes: {
    width: {
      control: "text",
      description: "Lebar sidebar (contoh: 320px, 100%).",
      table: { category: "Appearance" },
    },
    collapsedWidth: {
      control: "text",
      description: "Lebar sidebar saat mode collapsed.",
      table: { category: "Appearance" },
    },
    isCollapsed: {
      control: "boolean",
      description:
        "Aktifkan mode collapsed. Submenu akan muncul sebagai popover saat parent diklik.",
      table: { category: "Appearance" },
    },
    className: {
      control: "text",
      description: "Class tambahan untuk root sidebar.",
      table: { category: "Appearance" },
    },
    ariaLabel: {
      control: "text",
      description: "Aria label untuk elemen nav.",
      table: { category: "Accessibility" },
    },
    logo: {
      control: false,
      description: "Slot logo di header atas sidebar (mode normal).",
      table: { category: "Slots" },
    },
    logoSrc: {
      control: "text",
      description: "URL logo full pada area header atas.",
      table: { category: "Slots" },
    },
    collapsedLogo: {
      control: false,
      description: "Slot logo di header atas saat sidebar collapsed.",
      table: { category: "Slots" },
    },
    collapsedLogoSrc: {
      control: "text",
      description: "URL logo saat mode collapsed.",
      table: { category: "Slots" },
    },
    logoAlt: {
      control: "text",
      description: "Label aksesibilitas area logo.",
      table: { category: "Accessibility" },
    },
    items: {
      control: "object",
      description:
        "Daftar item sidebar. Struktur: `{ key, label, icon?, disabled?, children? }`.",
      table: {
        category: "Data",
        type: {
          summary:
            "Array<{ key: string; label: string; icon?: Component; disabled?: boolean; children?: Array<{ key: string; label: string; disabled?: boolean }> }>",
        },
      },
    },
    activeKey: {
      control: "text",
      description: "Active key untuk controlled mode.",
      table: { category: "State" },
    },
    defaultActiveKey: {
      control: "text",
      description: "Active key awal untuk uncontrolled mode.",
      table: { category: "State" },
    },
    expandedKeys: {
      control: "object",
      description: "Expanded keys untuk controlled mode submenu.",
      table: { category: "State" },
    },
    defaultExpandedKeys: {
      control: "object",
      description: "Expanded keys awal untuk uncontrolled mode submenu.",
      table: { category: "State" },
    },
    onActiveChange: {
      action: "active-change",
      description: "Callback ketika active item berubah.",
      table: { category: "Events" },
    },
    onExpandedChange: {
      action: "expanded-change",
      description: "Callback ketika daftar submenu expanded berubah.",
      table: { category: "Events" },
    },
  },
};

export const Playground = {};

export const GuideLike = {
  parameters: {
    docs: {
      description: {
        story:
          "Mereplikasi pola visual dari guide (placeholder labels) dengan satu grup submenu terbuka.",
      },
    },
  },
  args: {
    width: "320px",
    items: guideItems,
    defaultActiveKey: "home",
    defaultExpandedKeys: ["team"],
  },
};

export const CollapsedSubmenu = {
  parameters: {
    docs: {
      description: {
        story: "Contoh saat grup submenu tertutup secara default.",
      },
    },
  },
  args: {
    width: "320px",
    items: guideItems,
    defaultActiveKey: "settings",
    defaultExpandedKeys: [],
  },
};

export const CollapsedMode = {
  parameters: {
    docs: {
      description: {
        story:
          "Mode collapsed dengan interaksi popover submenu. Klik icon parent yang punya submenu untuk membuka daftar child.",
      },
    },
  },
  args: {
    items: guideItems,
    isCollapsed: true,
    collapsedWidth: "92px",
    logoSrc: fullLogoUrl,
    collapsedLogoSrc: compactLogoUrl,
    defaultActiveKey: "home",
    defaultExpandedKeys: ["team"],
  },
};

export const WithDisabledItems = {
  parameters: {
    docs: {
      description: {
        story: "Contoh state disabled pada parent dan child item.",
      },
    },
  },
  args: {
    width: "320px",
    items: [
      { key: "home", label: "Placeholder", icon: HomeIcon },
      { key: "overview", label: "Placeholder", icon: HomeIcon, disabled: true },
      {
        key: "team",
        label: "Placeholder",
        icon: UserGroupIcon,
        children: [
          { key: "child-1", label: "Placeholder" },
          { key: "child-2", label: "Placeholder", disabled: true },
        ],
      },
    ],
    defaultActiveKey: "home",
    defaultExpandedKeys: ["team"],
  },
};

export const Controlled = {
  parameters: {
    docs: {
      description: {
        story:
          "Contoh controlled mode untuk active item dan expanded submenu sekaligus.",
      },
    },
  },
  render: (args) => {
    const [active, setActive] = useState("dashboard");
    const [expanded, setExpanded] = useState(["workspace"]);

    return React.createElement(
      "div",
      { style: { display: "grid", gap: 10, width: "320px" } },
      React.createElement(Sidebar, {
        ...args,
        items: enterpriseItems,
        activeKey: active,
        expandedKeys: expanded,
        onActiveChange: (nextKey, item) => {
          setActive(nextKey);
          args.onActiveChange?.(nextKey, item);
        },
        onExpandedChange: (keys, item) => {
          setExpanded(keys);
          args.onExpandedChange?.(keys, item);
        },
      }),
      React.createElement(
        "p",
        {
          style: {
            margin: 0,
            fontSize: 12,
            color: "var(--text-medium-emphasis)",
          },
        },
        `Active: ${active} | Expanded: ${expanded.join(", ") || "-"}`,
      ),
    );
  },
  args: {
    width: "320px",
  },
};
