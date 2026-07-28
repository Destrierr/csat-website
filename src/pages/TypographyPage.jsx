import { useState } from "react";
import {
  ChatBubbleLeftRightIcon,
  PhoneIcon,
  PlusIcon,
} from "@heroicons/react/24/outline";
import { StarIcon } from "@heroicons/react/24/solid";
import Badge from "../components/badge/Badge";
import Button from "../components/button/Button";
import Checkbox from "../components/checkbox/Checkbox";
import Dropdown from "../components/dropdown/Dropdown";
import Input from "../components/input/Input";
import Alert from "../components/alert/Alert";
import Toggle from "../components/toggle/Toggle";
import RadioButton from "../components/radio-button/RadioButton";
import Avatar from "../components/avatar/Avatar";
import DatePicker from "../components/date-picker/DatePicker";
import Accordion from "../components/accordion/Accordion";
import Breadcrumbs from "../components/breadcrumbs/Breadcrumbs";
import Table from "../components/table/Table";

function TypographyPage() {
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [saveFavorite, setSaveFavorite] = useState(true);
  const [absoluteAlertKey, setAbsoluteAlertKey] = useState(0);
  const [selectedChatFilter, setSelectedChatFilter] = useState("all");
  const [selectedDate, setSelectedDate] = useState("2026-04-01");
  const [tableSelectable, setTableSelectable] = useState(true);
  const [selectedUserRows, setSelectedUserRows] = useState([]);

  const filterOptions = [
    { value: "all", label: "Semua Chat" },
    { value: "unread", label: "Belum Dibaca", icon: ChatBubbleLeftRightIcon },
    { value: "calls", label: "Panggilan", icon: PhoneIcon },
    { value: "groups", label: "Grup" },
  ];

  const quickActionOptions = [
    { value: "new-chat", label: "Chat Baru", icon: ChatBubbleLeftRightIcon },
    { value: "new-call", label: "Panggilan Baru", icon: PhoneIcon },
    { value: "new-group", label: "Buat Grup" },
  ];

  const avatarDemoSrc =
    "https://api.dicebear.com/9.x/adventurer/svg?seed=Valen";

  const accordionItems = [
    {
      key: "fitur",
      title: "Apa kelebihan komponen ini?",
      subtitle: "Reusable + style konsisten",
      content:
        "Accordion ini dibuat reusable, mendukung mode single/multiple, subtitle, disabled item, serta state controlled dan uncontrolled.",
      startContent: <StarIcon className="h-4 w-4" aria-hidden="true" />,
    },
    {
      key: "warna",
      title: "Apakah sudah pakai warna primary aplikasi?",
      subtitle: "Ya, pakai token warna",
      content:
        "Semua highlight, border aktif, dan hover sudah menggunakan token primary seperti --color-primary-500, --color-primary-300, dan --color-primary-50.",
    },
    {
      key: "disabled",
      title: "Item disabled",
      subtitle: "Contoh tidak bisa dibuka",
      content:
        "Item ini dinonaktifkan untuk menunjukkan state disabled pada Accordion.",
      disabled: true,
    },
  ];

  const breadcrumbItems = [
    { key: "home", label: "Home", href: "#home" },
    { key: "component", label: "Components", href: "#components" },
    { key: "ui", label: "UI Kit", href: "#ui-kit" },
    { key: "breadcrumbs", label: "Breadcrumbs", current: true },
  ];

  const tableColumns = [
    { key: "name", header: "Nama", sortable: true },
    { key: "email", header: "Email", sortable: true },
    { key: "department", header: "Departemen", sortable: true },
    { key: "location", header: "Lokasi", sortable: true },
    { key: "role", header: "Role", sortable: true },
    {
      key: "status",
      header: "Status",
      sortable: false,
      render: (value) => (
        <Badge
          label={value}
          size="small"
          variant="outline"
          tone={value === "Aktif" ? "success" : "warning"}
        />
      ),
    },
    { key: "lastActivity", header: "Aktivitas Terakhir", sortable: true },
    { key: "note", header: "Catatan", sortable: false },
    { key: "joinedAt", header: "Join Date", sortable: true },
  ];

  const tableData = [
    {
      id: "u-1",
      name: "Ari Pratama",
      email: "ari.pratama.enterprise@apik.id",
      department: "Engineering Platform",
      location: "Jakarta Selatan - Office A",
      role: "Admin",
      status: "Aktif",
      lastActivity: "2026-03-30 09:12",
      note: "Lead migration untuk modul dashboard analytics dan payment recon.",
      joinedAt: "2024-01-15",
    },
    {
      id: "u-2",
      name: "Dewi Larasati",
      email: "dewi.larasati.product@apik.id",
      department: "Product Management",
      location: "Bandung - Hybrid Workspace",
      role: "Product",
      status: "Aktif",
      lastActivity: "2026-03-31 14:42",
      note: "PIC roadmap Q3 untuk fitur onboarding merchant baru.",
      joinedAt: "2023-11-09",
    },
    {
      id: "u-3",
      name: "Rizky Saputra",
      email: "rizky.saputra.engineer@apik.id",
      department: "Backend Services",
      location: "Yogyakarta - Remote",
      role: "Engineer",
      status: "Pending",
      lastActivity: "2026-03-29 21:03",
      note: "Sedang review implementasi RBAC dan service token rotation.",
      joinedAt: "2024-03-21",
    },
    {
      id: "u-4",
      name: "Salsa Nabila",
      email: "salsa.nabila.design@apik.id",
      department: "Design System",
      location: "Surabaya - Remote",
      role: "Designer",
      status: "Aktif",
      lastActivity: "2026-03-31 10:18",
      note: "Maintaining design tokens dan accessibility guidelines komponen.",
      joinedAt: "2022-08-30",
    },
    {
      id: "u-5",
      name: "Fajar Nugroho",
      email: "fajar.nugroho.qa@apik.id",
      department: "Quality Assurance",
      location: "Semarang - Office B",
      role: "QA Lead",
      status: "Aktif",
      lastActivity: "2026-03-28 16:05",
      note: "Regression testing untuk release 2.8 dengan 120+ test scenario.",
      joinedAt: "2021-12-14",
    },
    {
      id: "u-6",
      name: "Mira Kurnia",
      email: "mira.kurnia.support@apik.id",
      department: "Customer Success",
      location: "Makassar - Remote",
      role: "Support",
      status: "Pending",
      lastActivity: "2026-03-30 07:44",
      note: "Menyiapkan knowledge base onboarding untuk tim support regional.",
      joinedAt: "2025-01-07",
    },
  ];

  return (
    <main className="typography-page">
      <section className="typography-section">
        <h1>Typography System</h1>
        <p className="b1">
          Preview untuk semua kategori typography: heading, subtitle, body, dan
          button.
        </p>
      </section>

      <section className="typography-section">
        <h2>Headings</h2>
        <div className="type-grid">
          <div className="type-row">
            <span className="type-label">H1</span>
            <h1>Heading 1</h1>
          </div>
          <div className="type-row">
            <span className="type-label">H2</span>
            <h2>Heading 2</h2>
          </div>
          <div className="type-row">
            <span className="type-label">H3</span>
            <h3>Heading 3</h3>
          </div>
          <div className="type-row">
            <span className="type-label">H4</span>
            <h4>Heading 4</h4>
          </div>
        </div>
      </section>

      <section className="typography-section">
        <h2>Subtitles</h2>
        <div className="type-grid">
          <div className="type-row">
            <span className="type-label">S1</span>
            <p className="s1">Subtitle 1 - SemiBold 600 / 18 / 28</p>
          </div>
          <div className="type-row">
            <span className="type-label">S2</span>
            <p className="s2">Subtitle 2 - SemiBold 600 / 16 / 24</p>
          </div>
        </div>
      </section>

      <section className="typography-section">
        <h2>Body</h2>
        <div className="type-grid">
          <div className="type-row">
            <span className="type-label">B1</span>
            <p className="b1">Body 1 - Medium 500 / 16 / 24</p>
          </div>
          <div className="type-row">
            <span className="type-label">B2</span>
            <p className="b2">Body 2 - Regular 500 / 16 / 24</p>
          </div>
          <div className="type-row">
            <span className="type-label">B3</span>
            <p className="b3">Body 3 - Medium 500 / 14 / 20</p>
          </div>
          <div className="type-row">
            <span className="type-label">B4</span>
            <p className="b4">Body 4 - Regular 500 / 14 / 20</p>
          </div>
        </div>
      </section>

      <section className="typography-section">
        <h2>Paragraph</h2>
        <div className="type-grid">
          <div className="type-row">
            <span className="type-label">P1</span>
            <p className="p1">Paragraph 1 - Bold 700 / 24 / 32</p>
          </div>
          <div className="type-row">
            <span className="type-label">P2</span>
            <p className="p2">Paragraph 2 - Medium 500 / 24 / 32</p>
          </div>
          <div className="type-row">
            <span className="type-label">P3</span>
            <p className="p3">Paragraph 3 - Regular 400 / 24 / 32</p>
          </div>
          <div className="type-row">
            <span className="type-label">P4</span>
            <p className="p4">Paragraph 4 - Bold 700 / 20 / 28</p>
          </div>
          <div className="type-row">
            <span className="type-label">P5</span>
            <p className="p5">Paragraph 5 - Medium 500 / 20 / 28</p>
          </div>
          <div className="type-row">
            <span className="type-label">P6</span>
            <p className="p6">Paragraph 6 - Regular 400 / 18 / 24</p>
          </div>
        </div>
      </section>

      <section className="typography-section">
        <h2>Primary Button</h2>
        <div className="button-preview">
          <div className="button-preview__header">
            <span className="type-label">State</span>
            <span className="type-label">Large</span>
            <span className="type-label">Medium</span>
            <span className="type-label">Small</span>
          </div>

          <div className="button-preview__row">
            <span className="button-preview__state s2">Default</span>
            <div className="button-preview__group">
              <Button
                variant="primary"
                size="large"
                leftIcon={PlusIcon}
                rightIcon={PlusIcon}
                text="Button"
              />
              <Button
                variant="primary"
                size="large"
                iconOnly
                icon={PlusIcon}
                aria-label="large primary icon button default"
              />
            </div>
            <div className="button-preview__group">
              <Button
                variant="primary"
                size="medium"
                leftIcon={PlusIcon}
                rightIcon={PlusIcon}
                text="Button"
              />
              <Button
                variant="primary"
                size="medium"
                iconOnly
                icon={PlusIcon}
                aria-label="medium primary icon button default"
              />
            </div>
            <div className="button-preview__group">
              <Button
                variant="primary"
                size="small"
                leftIcon={PlusIcon}
                rightIcon={PlusIcon}
                text="Button"
              />
              <Button
                variant="primary"
                size="small"
                iconOnly
                icon={PlusIcon}
                aria-label="small primary icon button default"
              />
            </div>
          </div>

          <div className="button-preview__row">
            <span className="button-preview__state s2">Hover</span>
            <div className="button-preview__group">
              <Button
                variant="primary"
                size="large"
                visualState="hover"
                leftIcon={PlusIcon}
                rightIcon={PlusIcon}
                text="Button"
              />
              <Button
                variant="primary"
                size="large"
                visualState="hover"
                iconOnly
                icon={PlusIcon}
                aria-label="large primary icon button hover"
              />
            </div>
            <div className="button-preview__group">
              <Button
                variant="primary"
                size="medium"
                visualState="hover"
                leftIcon={PlusIcon}
                rightIcon={PlusIcon}
                text="Button"
              />
              <Button
                variant="primary"
                size="medium"
                visualState="hover"
                iconOnly
                icon={PlusIcon}
                aria-label="medium primary icon button hover"
              />
            </div>
            <div className="button-preview__group">
              <Button
                variant="primary"
                size="small"
                visualState="hover"
                leftIcon={PlusIcon}
                rightIcon={PlusIcon}
                text="Button"
              />
              <Button
                variant="primary"
                size="small"
                visualState="hover"
                iconOnly
                icon={PlusIcon}
                aria-label="small primary icon button hover"
              />
            </div>
          </div>

          <div className="button-preview__row">
            <span className="button-preview__state s2">Focus</span>
            <div className="button-preview__group">
              <Button
                variant="primary"
                size="large"
                visualState="focus"
                leftIcon={PlusIcon}
                rightIcon={PlusIcon}
                text="Button"
              />
              <Button
                variant="primary"
                size="large"
                visualState="focus"
                iconOnly
                icon={PlusIcon}
                aria-label="large primary icon button focus"
              />
            </div>
            <div className="button-preview__group">
              <Button
                variant="primary"
                size="medium"
                visualState="focus"
                leftIcon={PlusIcon}
                rightIcon={PlusIcon}
                text="Button"
              />
              <Button
                variant="primary"
                size="medium"
                visualState="focus"
                iconOnly
                icon={PlusIcon}
                aria-label="medium primary icon button focus"
              />
            </div>
            <div className="button-preview__group">
              <Button
                variant="primary"
                size="small"
                visualState="focus"
                leftIcon={PlusIcon}
                rightIcon={PlusIcon}
                text="Button"
              />
              <Button
                variant="primary"
                size="small"
                visualState="focus"
                iconOnly
                icon={PlusIcon}
                aria-label="small primary icon button focus"
              />
            </div>
          </div>

          <div className="button-preview__row">
            <span className="button-preview__state s2">Disabled</span>
            <div className="button-preview__group">
              <Button
                variant="primary"
                size="large"
                disabled
                leftIcon={PlusIcon}
                rightIcon={PlusIcon}
                text="Button"
              />
              <Button
                variant="primary"
                size="large"
                disabled
                iconOnly
                icon={PlusIcon}
                aria-label="large primary icon button disabled"
              />
            </div>
            <div className="button-preview__group">
              <Button
                variant="primary"
                size="medium"
                disabled
                leftIcon={PlusIcon}
                rightIcon={PlusIcon}
                text="Button"
              />
              <Button
                variant="primary"
                size="medium"
                disabled
                iconOnly
                icon={PlusIcon}
                aria-label="medium primary icon button disabled"
              />
            </div>
            <div className="button-preview__group">
              <Button
                variant="primary"
                size="small"
                disabled
                leftIcon={PlusIcon}
                rightIcon={PlusIcon}
                text="Button"
              />
              <Button
                variant="primary"
                size="small"
                disabled
                iconOnly
                icon={PlusIcon}
                aria-label="small primary icon button disabled"
              />
            </div>
          </div>

          <div className="button-preview__row">
            <span className="button-preview__state s2">Loading</span>
            <div className="button-preview__group">
              <Button
                variant="primary"
                size="large"
                loading
                aria-label="large primary button loading"
              />
              <Button
                variant="primary"
                size="large"
                loading
                iconOnly
                aria-label="large primary icon button loading"
              />
            </div>
            <div className="button-preview__group">
              <Button
                variant="primary"
                size="medium"
                loading
                aria-label="medium primary button loading"
              />
              <Button
                variant="primary"
                size="medium"
                loading
                iconOnly
                aria-label="medium primary icon button loading"
              />
            </div>
            <div className="button-preview__group">
              <Button
                variant="primary"
                size="small"
                loading
                aria-label="small primary button loading"
              />
              <Button
                variant="primary"
                size="small"
                loading
                iconOnly
                aria-label="small primary icon button loading"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="typography-section">
        <h2>Secondary Button</h2>
        <div className="button-preview">
          <div className="button-preview__header">
            <span className="type-label">State</span>
            <span className="type-label">Large</span>
            <span className="type-label">Medium</span>
            <span className="type-label">Small</span>
          </div>

          <div className="button-preview__row">
            <span className="button-preview__state s2">Default</span>
            <div className="button-preview__group">
              <Button
                variant="secondary"
                size="large"
                leftIcon={PlusIcon}
                rightIcon={PlusIcon}
              >
                Button
              </Button>
              <Button
                variant="secondary"
                size="large"
                iconOnly
                icon={PlusIcon}
                aria-label="large secondary icon button default"
              />
            </div>
            <div className="button-preview__group">
              <Button
                variant="secondary"
                size="medium"
                leftIcon={PlusIcon}
                rightIcon={PlusIcon}
              >
                Button
              </Button>
              <Button
                variant="secondary"
                size="medium"
                iconOnly
                icon={PlusIcon}
                aria-label="medium secondary icon button default"
              />
            </div>
            <div className="button-preview__group">
              <Button
                variant="secondary"
                size="small"
                leftIcon={PlusIcon}
                rightIcon={PlusIcon}
              >
                Button
              </Button>
              <Button
                variant="secondary"
                size="small"
                iconOnly
                icon={PlusIcon}
                aria-label="small secondary icon button default"
              />
            </div>
          </div>

          <div className="button-preview__row">
            <span className="button-preview__state s2">Hover</span>
            <div className="button-preview__group">
              <Button
                variant="secondary"
                size="large"
                visualState="hover"
                leftIcon={PlusIcon}
                rightIcon={PlusIcon}
              >
                Button
              </Button>
              <Button
                variant="secondary"
                size="large"
                visualState="hover"
                iconOnly
                icon={PlusIcon}
                aria-label="large secondary icon button hover"
              />
            </div>
            <div className="button-preview__group">
              <Button
                variant="secondary"
                size="medium"
                visualState="hover"
                leftIcon={PlusIcon}
                rightIcon={PlusIcon}
              >
                Button
              </Button>
              <Button
                variant="secondary"
                size="medium"
                visualState="hover"
                iconOnly
                icon={PlusIcon}
                aria-label="medium secondary icon button hover"
              />
            </div>
            <div className="button-preview__group">
              <Button
                variant="secondary"
                size="small"
                visualState="hover"
                leftIcon={PlusIcon}
                rightIcon={PlusIcon}
              >
                Button
              </Button>
              <Button
                variant="secondary"
                size="small"
                visualState="hover"
                iconOnly
                icon={PlusIcon}
                aria-label="small secondary icon button hover"
              />
            </div>
          </div>

          <div className="button-preview__row">
            <span className="button-preview__state s2">Focus</span>
            <div className="button-preview__group">
              <Button
                variant="secondary"
                size="large"
                visualState="focus"
                leftIcon={PlusIcon}
                rightIcon={PlusIcon}
              >
                Button
              </Button>
              <Button
                variant="secondary"
                size="large"
                visualState="focus"
                iconOnly
                icon={PlusIcon}
                aria-label="large secondary icon button focus"
              />
            </div>
            <div className="button-preview__group">
              <Button
                variant="secondary"
                size="medium"
                visualState="focus"
                leftIcon={PlusIcon}
                rightIcon={PlusIcon}
              >
                Button
              </Button>
              <Button
                variant="secondary"
                size="medium"
                visualState="focus"
                iconOnly
                icon={PlusIcon}
                aria-label="medium secondary icon button focus"
              />
            </div>
            <div className="button-preview__group">
              <Button
                variant="secondary"
                size="small"
                visualState="focus"
                leftIcon={PlusIcon}
                rightIcon={PlusIcon}
              >
                Button
              </Button>
              <Button
                variant="secondary"
                size="small"
                visualState="focus"
                iconOnly
                icon={PlusIcon}
                aria-label="small secondary icon button focus"
              />
            </div>
          </div>

          <div className="button-preview__row">
            <span className="button-preview__state s2">Disabled</span>
            <div className="button-preview__group">
              <Button
                variant="secondary"
                size="large"
                disabled
                leftIcon={PlusIcon}
                rightIcon={PlusIcon}
              >
                Button
              </Button>
              <Button
                variant="secondary"
                size="large"
                disabled
                iconOnly
                icon={PlusIcon}
                aria-label="large secondary icon button disabled"
              />
            </div>
            <div className="button-preview__group">
              <Button
                variant="secondary"
                size="medium"
                disabled
                leftIcon={PlusIcon}
                rightIcon={PlusIcon}
              >
                Button
              </Button>
              <Button
                variant="secondary"
                size="medium"
                disabled
                iconOnly
                icon={PlusIcon}
                aria-label="medium secondary icon button disabled"
              />
            </div>
            <div className="button-preview__group">
              <Button
                variant="secondary"
                size="small"
                disabled
                leftIcon={PlusIcon}
                rightIcon={PlusIcon}
              >
                Button
              </Button>
              <Button
                variant="secondary"
                size="small"
                disabled
                iconOnly
                icon={PlusIcon}
                aria-label="small secondary icon button disabled"
              />
            </div>
          </div>

          <div className="button-preview__row">
            <span className="button-preview__state s2">Loading</span>
            <div className="button-preview__group">
              <Button
                variant="secondary"
                size="large"
                loading
                aria-label="large secondary button loading"
              />
              <Button
                variant="secondary"
                size="large"
                loading
                iconOnly
                aria-label="large secondary icon button loading"
              />
            </div>
            <div className="button-preview__group">
              <Button
                variant="secondary"
                size="medium"
                loading
                aria-label="medium secondary button loading"
              />
              <Button
                variant="secondary"
                size="medium"
                loading
                iconOnly
                aria-label="medium secondary icon button loading"
              />
            </div>
            <div className="button-preview__group">
              <Button
                variant="secondary"
                size="small"
                loading
                aria-label="small secondary button loading"
              />
              <Button
                variant="secondary"
                size="small"
                loading
                iconOnly
                aria-label="small secondary icon button loading"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="typography-section">
        <h2>Tertiary Button</h2>
        <div className="button-preview">
          <div className="button-preview__header">
            <span className="type-label">State</span>
            <span className="type-label">Large</span>
            <span className="type-label">Medium</span>
            <span className="type-label">Small</span>
          </div>

          <div className="button-preview__row">
            <span className="button-preview__state s2">Default</span>
            <div className="button-preview__group">
              <Button
                variant="tertiary"
                size="large"
                leftIcon={PlusIcon}
                rightIcon={PlusIcon}
              >
                Button
              </Button>
              <Button
                variant="tertiary"
                size="large"
                iconOnly
                icon={PlusIcon}
                aria-label="large tertiary icon button default"
              />
            </div>
            <div className="button-preview__group">
              <Button
                variant="tertiary"
                size="medium"
                leftIcon={PlusIcon}
                rightIcon={PlusIcon}
              >
                Button
              </Button>
              <Button
                variant="tertiary"
                size="medium"
                iconOnly
                icon={PlusIcon}
                aria-label="medium tertiary icon button default"
              />
            </div>
            <div className="button-preview__group">
              <Button
                variant="tertiary"
                size="small"
                leftIcon={PlusIcon}
                rightIcon={PlusIcon}
              >
                Button
              </Button>
              <Button
                variant="tertiary"
                size="small"
                iconOnly
                icon={PlusIcon}
                aria-label="small tertiary icon button default"
              />
            </div>
          </div>

          <div className="button-preview__row">
            <span className="button-preview__state s2">Hover</span>
            <div className="button-preview__group">
              <Button
                variant="tertiary"
                size="large"
                visualState="hover"
                leftIcon={PlusIcon}
                rightIcon={PlusIcon}
              >
                Button
              </Button>
              <Button
                variant="tertiary"
                size="large"
                visualState="hover"
                iconOnly
                icon={PlusIcon}
                aria-label="large tertiary icon button hover"
              />
            </div>
            <div className="button-preview__group">
              <Button
                variant="tertiary"
                size="medium"
                visualState="hover"
                leftIcon={PlusIcon}
                rightIcon={PlusIcon}
              >
                Button
              </Button>
              <Button
                variant="tertiary"
                size="medium"
                visualState="hover"
                iconOnly
                icon={PlusIcon}
                aria-label="medium tertiary icon button hover"
              />
            </div>
            <div className="button-preview__group">
              <Button
                variant="tertiary"
                size="small"
                visualState="hover"
                leftIcon={PlusIcon}
                rightIcon={PlusIcon}
              >
                Button
              </Button>
              <Button
                variant="tertiary"
                size="small"
                visualState="hover"
                iconOnly
                icon={PlusIcon}
                aria-label="small tertiary icon button hover"
              />
            </div>
          </div>

          <div className="button-preview__row">
            <span className="button-preview__state s2">Focus</span>
            <div className="button-preview__group">
              <Button
                variant="tertiary"
                size="large"
                visualState="focus"
                leftIcon={PlusIcon}
                rightIcon={PlusIcon}
              >
                Button
              </Button>
              <Button
                variant="tertiary"
                size="large"
                visualState="focus"
                iconOnly
                icon={PlusIcon}
                aria-label="large tertiary icon button focus"
              />
            </div>
            <div className="button-preview__group">
              <Button
                variant="tertiary"
                size="medium"
                visualState="focus"
                leftIcon={PlusIcon}
                rightIcon={PlusIcon}
              >
                Button
              </Button>
              <Button
                variant="tertiary"
                size="medium"
                visualState="focus"
                iconOnly
                icon={PlusIcon}
                aria-label="medium tertiary icon button focus"
              />
            </div>
            <div className="button-preview__group">
              <Button
                variant="tertiary"
                size="small"
                visualState="focus"
                leftIcon={PlusIcon}
                rightIcon={PlusIcon}
              >
                Button
              </Button>
              <Button
                variant="tertiary"
                size="small"
                visualState="focus"
                iconOnly
                icon={PlusIcon}
                aria-label="small tertiary icon button focus"
              />
            </div>
          </div>

          <div className="button-preview__row">
            <span className="button-preview__state s2">Disabled</span>
            <div className="button-preview__group">
              <Button
                variant="tertiary"
                size="large"
                disabled
                leftIcon={PlusIcon}
                rightIcon={PlusIcon}
              >
                Button
              </Button>
              <Button
                variant="tertiary"
                size="large"
                disabled
                iconOnly
                icon={PlusIcon}
                aria-label="large tertiary icon button disabled"
              />
            </div>
            <div className="button-preview__group">
              <Button
                variant="tertiary"
                size="medium"
                disabled
                leftIcon={PlusIcon}
                rightIcon={PlusIcon}
              >
                Button
              </Button>
              <Button
                variant="tertiary"
                size="medium"
                disabled
                iconOnly
                icon={PlusIcon}
                aria-label="medium tertiary icon button disabled"
              />
            </div>
            <div className="button-preview__group">
              <Button
                variant="tertiary"
                size="small"
                disabled
                leftIcon={PlusIcon}
                rightIcon={PlusIcon}
              >
                Button
              </Button>
              <Button
                variant="tertiary"
                size="small"
                disabled
                iconOnly
                icon={PlusIcon}
                aria-label="small tertiary icon button disabled"
              />
            </div>
          </div>

          <div className="button-preview__row">
            <span className="button-preview__state s2">Loading</span>
            <div className="button-preview__group">
              <Button
                variant="tertiary"
                size="large"
                loading
                aria-label="large tertiary button loading"
              />
              <Button
                variant="tertiary"
                size="large"
                loading
                iconOnly
                aria-label="large tertiary icon button loading"
              />
            </div>
            <div className="button-preview__group">
              <Button
                variant="tertiary"
                size="medium"
                loading
                aria-label="medium tertiary button loading"
              />
              <Button
                variant="tertiary"
                size="medium"
                loading
                iconOnly
                aria-label="medium tertiary icon button loading"
              />
            </div>
            <div className="button-preview__group">
              <Button
                variant="tertiary"
                size="small"
                loading
                aria-label="small tertiary button loading"
              />
              <Button
                variant="tertiary"
                size="small"
                loading
                iconOnly
                aria-label="small tertiary icon button loading"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="typography-section">
        <h2>Input Field</h2>
        <div className="input-preview">
          <div className="input-preview__header">
            <span className="type-label">State</span>
            <span className="type-label">Large</span>
            <span className="type-label">Medium</span>
          </div>

          <div className="input-preview__row">
            <span className="input-preview__state s2">Default</span>
            <Input
              size="large"
              state="default"
              label="Label"
              helperText="Helper Text"
            />
            <Input
              size="medium"
              state="default"
              label="Password"
              type="password"
              required
              helperText="Helper Text"
            />
          </div>

          <div className="input-preview__row">
            <span className="input-preview__state s2">Field</span>
            <Input
              size="large"
              state="field"
              label="Label"
              helperText="Helper Text"
            />
            <Input
              size="medium"
              state="field"
              label="Label"
              helperText="Helper Text"
            />
          </div>

          <div className="input-preview__row">
            <span className="input-preview__state s2">Focus</span>
            <Input
              size="large"
              state="focus"
              label="Label"
              placeholder="Typing"
              helperText="Helper Text"
            />
            <Input
              size="medium"
              state="focus"
              label="Label"
              placeholder="Typing"
              helperText="Helper Text"
            />
          </div>

          <div className="input-preview__row">
            <span className="input-preview__state s2">Info</span>
            <Input
              size="large"
              state="info"
              label="Label"
              helperText="Helper Text"
            />
            <Input
              size="medium"
              state="info"
              label="Label"
              helperText="Helper Text"
            />
          </div>

          <div className="input-preview__row">
            <span className="input-preview__state s2">Disabled</span>
            <Input
              size="large"
              disabled
              label="Label"
              helperText="Helper Text"
            />
            <Input
              size="medium"
              disabled
              label="Label"
              helperText="Helper Text"
            />
          </div>

          <div className="input-preview__row">
            <span className="input-preview__state s2">Success</span>
            <Input
              size="large"
              state="success"
              label="Label"
              helperText="Helper Text"
            />
            <Input
              size="medium"
              state="success"
              label="Label"
              helperText="Helper Text"
            />
          </div>

          <div className="input-preview__row">
            <span className="input-preview__state s2">Warning</span>
            <Input
              size="large"
              state="warning"
              label="Label"
              helperText="Helper Text"
            />
            <Input
              size="medium"
              state="warning"
              label="Label"
              helperText="Helper Text"
            />
          </div>

          <div className="input-preview__row">
            <span className="input-preview__state s2">Error</span>
            <Input
              size="large"
              state="error"
              label="Label"
              helperText="Helper Text"
            />
            <Input
              size="medium"
              state="error"
              label="Label"
              helperText="Helper Text"
            />
          </div>
        </div>
      </section>

      <section className="typography-section">
        <h2>Badge</h2>
        <div className="badge-preview">
          <div className="badge-preview__header">
            <span className="type-label">State</span>
            <span className="type-label">Pill / Clip</span>
            <span className="type-label">Medium</span>
            <span className="type-label">Small</span>
          </div>

          <div className="badge-preview__body">
            <div className="badge-preview__row">
              <span className="badge-preview__state s2">Default</span>
              <div className="badge-preview__group">
                <Badge
                  size="large"
                  tone="default"
                  variant="solid"
                  icon={StarIcon}
                  label="Badge"
                  removable
                  onRemove={() => {}}
                />
                <Badge
                  size="large"
                  tone="default"
                  variant="outline"
                  icon={StarIcon}
                  label="Badge"
                  removable
                  onRemove={() => {}}
                />
                <Badge
                  size="large"
                  tone="default"
                  variant="solid"
                  shape="clip"
                  removable
                  onRemove={() => {}}
                />
                <Badge
                  size="large"
                  tone="default"
                  variant="outline"
                  shape="clip"
                  removable
                  onRemove={() => {}}
                />
              </div>
              <div className="badge-preview__group">
                <Badge
                  size="medium"
                  tone="default"
                  variant="solid"
                  icon={StarIcon}
                  label="Badge"
                  removable
                  onRemove={() => {}}
                />
                <Badge
                  size="medium"
                  tone="default"
                  variant="outline"
                  icon={StarIcon}
                  label="Badge"
                  removable
                  onRemove={() => {}}
                />
                <Badge
                  size="medium"
                  tone="default"
                  variant="solid"
                  shape="clip"
                  removable
                  onRemove={() => {}}
                />
                <Badge
                  size="medium"
                  tone="default"
                  variant="outline"
                  shape="clip"
                  removable
                  onRemove={() => {}}
                />
              </div>
              <div className="badge-preview__group">
                <Badge
                  size="small"
                  tone="default"
                  variant="solid"
                  icon={StarIcon}
                  label="Badge"
                  removable
                  onRemove={() => {}}
                />
                <Badge
                  size="small"
                  tone="default"
                  variant="outline"
                  icon={StarIcon}
                  label="Badge"
                  removable
                  onRemove={() => {}}
                />
                <Badge
                  size="small"
                  tone="default"
                  variant="solid"
                  shape="clip"
                  removable
                  onRemove={() => {}}
                />
                <Badge
                  size="small"
                  tone="default"
                  variant="outline"
                  shape="clip"
                  removable
                  onRemove={() => {}}
                />
              </div>
            </div>

            <div className="badge-preview__row">
              <span className="badge-preview__state s2">Neutral</span>
              <div className="badge-preview__group">
                <Badge
                  size="large"
                  tone="neutral"
                  variant="solid"
                  icon={StarIcon}
                  label="Badge"
                  removable
                  onRemove={() => {}}
                />
                <Badge
                  size="large"
                  tone="neutral"
                  variant="outline"
                  icon={StarIcon}
                  label="Badge"
                  removable
                  onRemove={() => {}}
                />
                <Badge
                  size="large"
                  tone="neutral"
                  variant="solid"
                  shape="clip"
                  removable
                  onRemove={() => {}}
                />
                <Badge
                  size="large"
                  tone="neutral"
                  variant="outline"
                  shape="clip"
                  removable
                  onRemove={() => {}}
                />
              </div>
              <div className="badge-preview__group">
                <Badge
                  size="medium"
                  tone="neutral"
                  variant="solid"
                  icon={StarIcon}
                  label="Badge"
                  removable
                  onRemove={() => {}}
                />
                <Badge
                  size="medium"
                  tone="neutral"
                  variant="outline"
                  icon={StarIcon}
                  label="Badge"
                  removable
                  onRemove={() => {}}
                />
                <Badge
                  size="medium"
                  tone="neutral"
                  variant="solid"
                  shape="clip"
                  removable
                  onRemove={() => {}}
                />
                <Badge
                  size="medium"
                  tone="neutral"
                  variant="outline"
                  shape="clip"
                  removable
                  onRemove={() => {}}
                />
              </div>
              <div className="badge-preview__group">
                <Badge
                  size="small"
                  tone="neutral"
                  variant="solid"
                  icon={StarIcon}
                  label="Badge"
                  removable
                  onRemove={() => {}}
                />
                <Badge
                  size="small"
                  tone="neutral"
                  variant="outline"
                  icon={StarIcon}
                  label="Badge"
                  removable
                  onRemove={() => {}}
                />
                <Badge
                  size="small"
                  tone="neutral"
                  variant="solid"
                  shape="clip"
                  removable
                  onRemove={() => {}}
                />
                <Badge
                  size="small"
                  tone="neutral"
                  variant="outline"
                  shape="clip"
                  removable
                  onRemove={() => {}}
                />
              </div>
            </div>

            <div className="badge-preview__row">
              <span className="badge-preview__state s2">Info</span>
              <div className="badge-preview__group">
                <Badge
                  size="large"
                  tone="info"
                  variant="solid"
                  icon={StarIcon}
                  label="Badge"
                  removable
                  onRemove={() => {}}
                />
                <Badge
                  size="large"
                  tone="info"
                  variant="outline"
                  icon={StarIcon}
                  label="Badge"
                  removable
                  onRemove={() => {}}
                />
                <Badge
                  size="large"
                  tone="info"
                  variant="solid"
                  shape="clip"
                  removable
                  onRemove={() => {}}
                />
                <Badge
                  size="large"
                  tone="info"
                  variant="outline"
                  shape="clip"
                  removable
                  onRemove={() => {}}
                />
              </div>
              <div className="badge-preview__group">
                <Badge
                  size="medium"
                  tone="info"
                  variant="solid"
                  icon={StarIcon}
                  label="Badge"
                  removable
                  onRemove={() => {}}
                />
                <Badge
                  size="medium"
                  tone="info"
                  variant="outline"
                  icon={StarIcon}
                  label="Badge"
                  removable
                  onRemove={() => {}}
                />
                <Badge
                  size="medium"
                  tone="info"
                  variant="solid"
                  shape="clip"
                  removable
                  onRemove={() => {}}
                />
                <Badge
                  size="medium"
                  tone="info"
                  variant="outline"
                  shape="clip"
                  removable
                  onRemove={() => {}}
                />
              </div>
              <div className="badge-preview__group">
                <Badge
                  size="small"
                  tone="info"
                  variant="solid"
                  icon={StarIcon}
                  label="Badge"
                  removable
                  onRemove={() => {}}
                />
                <Badge
                  size="small"
                  tone="info"
                  variant="outline"
                  icon={StarIcon}
                  label="Badge"
                  removable
                  onRemove={() => {}}
                />
                <Badge
                  size="small"
                  tone="info"
                  variant="solid"
                  shape="clip"
                  removable
                  onRemove={() => {}}
                />
                <Badge
                  size="small"
                  tone="info"
                  variant="outline"
                  shape="clip"
                  removable
                  onRemove={() => {}}
                />
              </div>
            </div>

            <div className="badge-preview__row">
              <span className="badge-preview__state s2">Success</span>
              <div className="badge-preview__group">
                <Badge
                  size="large"
                  tone="success"
                  variant="solid"
                  icon={StarIcon}
                  label="Badge"
                  removable
                  onRemove={() => {}}
                />
                <Badge
                  size="large"
                  tone="success"
                  variant="outline"
                  icon={StarIcon}
                  label="Badge"
                  removable
                  onRemove={() => {}}
                />
                <Badge
                  size="large"
                  tone="success"
                  variant="solid"
                  shape="clip"
                  removable
                  onRemove={() => {}}
                />
                <Badge
                  size="large"
                  tone="success"
                  variant="outline"
                  shape="clip"
                  removable
                  onRemove={() => {}}
                />
              </div>
              <div className="badge-preview__group">
                <Badge
                  size="medium"
                  tone="success"
                  variant="solid"
                  icon={StarIcon}
                  label="Badge"
                  removable
                  onRemove={() => {}}
                />
                <Badge
                  size="medium"
                  tone="success"
                  variant="outline"
                  icon={StarIcon}
                  label="Badge"
                  removable
                  onRemove={() => {}}
                />
                <Badge
                  size="medium"
                  tone="success"
                  variant="solid"
                  shape="clip"
                  removable
                  onRemove={() => {}}
                />
                <Badge
                  size="medium"
                  tone="success"
                  variant="outline"
                  shape="clip"
                  removable
                  onRemove={() => {}}
                />
              </div>
              <div className="badge-preview__group">
                <Badge
                  size="small"
                  tone="success"
                  variant="solid"
                  icon={StarIcon}
                  label="Badge"
                  removable
                  onRemove={() => {}}
                />
                <Badge
                  size="small"
                  tone="success"
                  variant="outline"
                  icon={StarIcon}
                  label="Badge"
                  removable
                  onRemove={() => {}}
                />
                <Badge
                  size="small"
                  tone="success"
                  variant="solid"
                  shape="clip"
                  removable
                  onRemove={() => {}}
                />
                <Badge
                  size="small"
                  tone="success"
                  variant="outline"
                  shape="clip"
                  removable
                  onRemove={() => {}}
                />
              </div>
            </div>

            <div className="badge-preview__row">
              <span className="badge-preview__state s2">Warning</span>
              <div className="badge-preview__group">
                <Badge
                  size="large"
                  tone="warning"
                  variant="solid"
                  icon={StarIcon}
                  label="Badge"
                  removable
                  onRemove={() => {}}
                />
                <Badge
                  size="large"
                  tone="warning"
                  variant="outline"
                  icon={StarIcon}
                  label="Badge"
                  removable
                  onRemove={() => {}}
                />
                <Badge
                  size="large"
                  tone="warning"
                  variant="solid"
                  shape="clip"
                  removable
                  onRemove={() => {}}
                />
                <Badge
                  size="large"
                  tone="warning"
                  variant="outline"
                  shape="clip"
                  removable
                  onRemove={() => {}}
                />
              </div>
              <div className="badge-preview__group">
                <Badge
                  size="medium"
                  tone="warning"
                  variant="solid"
                  icon={StarIcon}
                  label="Badge"
                  removable
                  onRemove={() => {}}
                />
                <Badge
                  size="medium"
                  tone="warning"
                  variant="outline"
                  icon={StarIcon}
                  label="Badge"
                  removable
                  onRemove={() => {}}
                />
                <Badge
                  size="medium"
                  tone="warning"
                  variant="solid"
                  shape="clip"
                  removable
                  onRemove={() => {}}
                />
                <Badge
                  size="medium"
                  tone="warning"
                  variant="outline"
                  shape="clip"
                  removable
                  onRemove={() => {}}
                />
              </div>
              <div className="badge-preview__group">
                <Badge
                  size="small"
                  tone="warning"
                  variant="solid"
                  icon={StarIcon}
                  label="Badge"
                  removable
                  onRemove={() => {}}
                />
                <Badge
                  size="small"
                  tone="warning"
                  variant="outline"
                  icon={StarIcon}
                  label="Badge"
                  removable
                  onRemove={() => {}}
                />
                <Badge
                  size="small"
                  tone="warning"
                  variant="solid"
                  shape="clip"
                  removable
                  onRemove={() => {}}
                />
                <Badge
                  size="small"
                  tone="warning"
                  variant="outline"
                  shape="clip"
                  removable
                  onRemove={() => {}}
                />
              </div>
            </div>

            <div className="badge-preview__row">
              <span className="badge-preview__state s2">Error</span>
              <div className="badge-preview__group">
                <Badge
                  size="large"
                  tone="error"
                  variant="solid"
                  icon={StarIcon}
                  label="Badge"
                  removable
                  onRemove={() => {}}
                />
                <Badge
                  size="large"
                  tone="error"
                  variant="outline"
                  icon={StarIcon}
                  label="Badge"
                  removable
                  onRemove={() => {}}
                />
                <Badge
                  size="large"
                  tone="error"
                  variant="solid"
                  shape="clip"
                  removable
                  onRemove={() => {}}
                />
                <Badge
                  size="large"
                  tone="error"
                  variant="outline"
                  shape="clip"
                  removable
                  onRemove={() => {}}
                />
              </div>
              <div className="badge-preview__group">
                <Badge
                  size="medium"
                  tone="error"
                  variant="solid"
                  icon={StarIcon}
                  label="Badge"
                  removable
                  onRemove={() => {}}
                />
                <Badge
                  size="medium"
                  tone="error"
                  variant="outline"
                  icon={StarIcon}
                  label="Badge"
                  removable
                  onRemove={() => {}}
                />
                <Badge
                  size="medium"
                  tone="error"
                  variant="solid"
                  shape="clip"
                  removable
                  onRemove={() => {}}
                />
                <Badge
                  size="medium"
                  tone="error"
                  variant="outline"
                  shape="clip"
                  removable
                  onRemove={() => {}}
                />
              </div>
              <div className="badge-preview__group">
                <Badge
                  size="small"
                  tone="error"
                  variant="solid"
                  icon={StarIcon}
                  label="Badge"
                  removable
                  onRemove={() => {}}
                />
                <Badge
                  size="small"
                  tone="error"
                  variant="outline"
                  icon={StarIcon}
                  label="Badge"
                  removable
                  onRemove={() => {}}
                />
                <Badge
                  size="small"
                  tone="error"
                  variant="solid"
                  shape="clip"
                  removable
                  onRemove={() => {}}
                />
                <Badge
                  size="small"
                  tone="error"
                  variant="outline"
                  shape="clip"
                  removable
                  onRemove={() => {}}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="typography-section">
        <h2>Check Box</h2>
        <div className="checkbox-preview">
          <div className="checkbox-preview__header">
            <span className="type-label">State</span>
            <span className="type-label">Standalone</span>
            <span className="type-label">Label Right</span>
            <span className="type-label">Label Left</span>
          </div>

          <div className="checkbox-preview__body">
            <div className="checkbox-preview__row">
              <span className="checkbox-preview__state s2">Unselected</span>
              <div className="checkbox-preview__cell">
                <Checkbox visualState="default" />
              </div>
              <div className="checkbox-preview__cell">
                <Checkbox
                  visualState="default"
                  label="Label Text"
                  labelPosition="right"
                />
              </div>
              <div className="checkbox-preview__cell">
                <Checkbox
                  visualState="default"
                  label="Label Text"
                  labelPosition="left"
                />
              </div>
            </div>

            <div className="checkbox-preview__row">
              <span className="checkbox-preview__state s2">Hover</span>
              <div className="checkbox-preview__cell">
                <Checkbox visualState="hover" />
              </div>
              <div className="checkbox-preview__cell">
                <Checkbox
                  visualState="hover"
                  label="Label Text"
                  labelPosition="right"
                />
              </div>
              <div className="checkbox-preview__cell">
                <Checkbox
                  visualState="hover"
                  label="Label Text"
                  labelPosition="left"
                />
              </div>
            </div>

            <div className="checkbox-preview__row">
              <span className="checkbox-preview__state s2">Focus</span>
              <div className="checkbox-preview__cell">
                <Checkbox visualState="focus" />
              </div>
              <div className="checkbox-preview__cell">
                <Checkbox
                  visualState="focus"
                  label="Label Text"
                  labelPosition="right"
                />
              </div>
              <div className="checkbox-preview__cell">
                <Checkbox
                  visualState="focus"
                  label="Label Text"
                  labelPosition="left"
                />
              </div>
            </div>

            <div className="checkbox-preview__row">
              <span className="checkbox-preview__state s2">Selected</span>
              <div className="checkbox-preview__cell">
                <Checkbox visualState="selected" />
              </div>
              <div className="checkbox-preview__cell">
                <Checkbox
                  visualState="selected"
                  label="Label Text"
                  labelPosition="right"
                />
              </div>
              <div className="checkbox-preview__cell">
                <Checkbox
                  visualState="selected"
                  label="Label Text"
                  labelPosition="left"
                />
              </div>
            </div>

            <div className="checkbox-preview__row">
              <span className="checkbox-preview__state s2">Indeterminate</span>
              <div className="checkbox-preview__cell">
                <Checkbox visualState="indeterminate" />
              </div>
              <div className="checkbox-preview__cell">
                <Checkbox
                  visualState="indeterminate"
                  label="Label Text"
                  labelPosition="right"
                />
              </div>
              <div className="checkbox-preview__cell">
                <Checkbox
                  visualState="indeterminate"
                  label="Label Text"
                  labelPosition="left"
                />
              </div>
            </div>

            <div className="checkbox-preview__row">
              <span className="checkbox-preview__state s2">
                Read Only / Disabled
              </span>
              <div className="checkbox-preview__cell">
                <Checkbox visualState="disabled" />
              </div>
              <div className="checkbox-preview__cell">
                <Checkbox
                  visualState="disabled"
                  label="Label Text"
                  labelPosition="right"
                />
              </div>
              <div className="checkbox-preview__cell">
                <Checkbox
                  visualState="disabled"
                  label="Label Text"
                  labelPosition="left"
                />
              </div>
            </div>

            <div className="checkbox-preview__row">
              <span className="checkbox-preview__state s2">Error</span>
              <div className="checkbox-preview__cell">
                <Checkbox visualState="error" />
              </div>
              <div className="checkbox-preview__cell">
                <Checkbox
                  visualState="error"
                  label="Label Text"
                  labelPosition="right"
                />
              </div>
              <div className="checkbox-preview__cell">
                <Checkbox
                  visualState="error"
                  label="Label Text"
                  labelPosition="left"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="checkbox-preview" style={{ marginTop: "24px" }}>
          <h3 style={{ margin: 0 }}>Interactive</h3>
          <p
            className="b4"
            style={{ margin: 0, color: "var(--text-medium-emphasis)" }}
          >
            Klik checkbox untuk select / unselect.
          </p>
          <div className="checkbox-preview__body">
            <div className="checkbox-preview__row">
              <span className="checkbox-preview__state s2">Controlled</span>
              <div className="checkbox-preview__cell">
                <Checkbox
                  checked={acceptTerms}
                  onChange={(event) => setAcceptTerms(event.target.checked)}
                  label="Terima syarat & ketentuan"
                  id="checkbox-accept-terms"
                />
              </div>
              <div className="checkbox-preview__cell">
                <Checkbox
                  checked={saveFavorite}
                  onChange={(event) => setSaveFavorite(event.target.checked)}
                  label="Simpan sebagai favorit"
                  id="checkbox-save-favorite"
                />
              </div>
              <div className="checkbox-preview__cell">
                <span
                  className="b4"
                  style={{ color: "var(--text-medium-emphasis)" }}
                >
                  Terms: {acceptTerms ? "Selected" : "Unselected"} | Favorite:{" "}
                  {saveFavorite ? "Selected" : "Unselected"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="typography-section">
        <h2>Avatar</h2>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border-2 border-dashed border-(--color-primary-300) p-6">
            <div className="mb-10 flex items-center gap-8">
              <Avatar src={avatarDemoSrc} size="h2" name="Valen" />
              <Avatar src={avatarDemoSrc} size="h3" name="Valen" />
              <Avatar src={avatarDemoSrc} size="p4" name="Valen" />
              <Avatar src={avatarDemoSrc} size="s2" name="Valen" />
            </div>

            <div className="flex items-center gap-8">
              <Avatar initials="A" size="h2" />
              <Avatar initials="A" size="h3" />
              <Avatar initials="A" size="p4" />
              <Avatar initials="A" size="s2" />
            </div>
          </div>

          <div className="rounded-2xl border border-(--border) p-6 text-left">
            <h3 className="mb-4">Dimension</h3>
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="rounded-xl border border-(--border) p-4">
                <p className="b4 mb-2 text-(--text-medium-emphasis)">Text H2</p>
                <div className="mb-2">
                  <Avatar initials="A" size="h2" />
                </div>
                <p className="b4 text-(--text-medium-emphasis)">60 x 60</p>
              </div>
              <div className="rounded-xl border border-(--border) p-4">
                <p className="b4 mb-2 text-(--text-medium-emphasis)">Text H3</p>
                <div className="mb-2">
                  <Avatar initials="A" size="h3" />
                </div>
                <p className="b4 text-(--text-medium-emphasis)">48 x 48</p>
              </div>
              <div className="rounded-xl border border-(--border) p-4">
                <p className="b4 mb-2 text-(--text-medium-emphasis)">
                  Text Paragraph 4
                </p>
                <div className="mb-2">
                  <Avatar initials="A" size="p4" />
                </div>
                <p className="b4 text-(--text-medium-emphasis)">40 x 40</p>
              </div>
              <div className="rounded-xl border border-(--border) p-4">
                <p className="b4 mb-2 text-(--text-medium-emphasis)">
                  Text Sub Title 2
                </p>
                <div className="mb-2">
                  <Avatar initials="A" size="s2" />
                </div>
                <p className="b4 text-(--text-medium-emphasis)">32 x 32</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="typography-section">
        <h2>Date Picker</h2>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border-2 border-dashed border-(--color-primary-300) p-6">
            <DatePicker
              label="Tanggal"
              value={selectedDate}
              onChange={(event) => setSelectedDate(event.target.value)}
            />
          </div>

          <div className="rounded-2xl border border-(--border) p-6 text-left">
            <h3 className="mb-4">Value</h3>
            <p className="b3 text-(--text-high-emphasis)">
              Selected date: {selectedDate || "-"}
            </p>
            <p className="b4 mt-2 text-(--text-medium-emphasis)">
              Format value: YYYY-MM-DD
            </p>
          </div>
        </div>
      </section>

      <section className="typography-section">
        <h2>Table</h2>

        <div className="rounded-2xl border border-(--border) p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <Toggle
              checked={tableSelectable}
              onChange={(event) => setTableSelectable(event.target.checked)}
              label="Select On/Off"
              id="toggle-table-selectable"
            />
          </div>

          <Table
            columns={tableColumns}
            data={tableData}
            displayCount={10}
            selectable={tableSelectable}
            selectedRowKeys={selectedUserRows}
            onSelectedRowKeysChange={setSelectedUserRows}
            defaultSort={{ key: "name", direction: "asc" }}
            actions="create, update, delete, detail"
            onActionClick={(actionKey, row) => console.info(`${actionKey} row`, row.id)}
            actionsHeader="Aksi"
          />
        </div>
      </section>

      <section className="typography-section">
        <h2>Accordion</h2>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border-2 border-dashed border-(--color-primary-300) p-6">
            <h3 className="mb-4">Single</h3>
            <Accordion items={accordionItems} selectionMode="single" />
          </div>

          <div className="rounded-2xl border border-(--border) p-6">
            <h3 className="mb-4">Multiple + Solid</h3>
            <Accordion
              items={accordionItems.slice(0, 2)}
              selectionMode="multiple"
              defaultExpandedKeys={["fitur"]}
              variant="solid"
            />
          </div>
        </div>
      </section>

      <section className="typography-section">
        <h2>Toggle</h2>

        <div className="toggle-preview">
          <div className="toggle-preview__panel">
            <div className="toggle-preview__row">
              <span className="toggle-preview__state s2">Default</span>
              <div className="toggle-preview__pair">
                <Toggle visualState="default" checked={false} />
                <Toggle visualState="default" checked />
              </div>
            </div>

            <div className="toggle-preview__row">
              <span className="toggle-preview__state s2">Hover</span>
              <div className="toggle-preview__pair">
                <Toggle visualState="hover" checked={false} />
                <Toggle visualState="hover" checked />
              </div>
            </div>

            <div className="toggle-preview__row">
              <span className="toggle-preview__state s2">Focus</span>
              <div className="toggle-preview__pair">
                <Toggle visualState="focus" checked={false} />
                <Toggle visualState="focus" checked />
              </div>
            </div>

            <div className="toggle-preview__row">
              <span className="toggle-preview__state s2">Disabled</span>
              <div className="toggle-preview__pair">
                <Toggle visualState="disabled" checked={false} />
                <Toggle visualState="disabled" checked />
              </div>
            </div>
          </div>

          <div className="toggle-preview__panel">
            <div className="toggle-preview__row">
              <span className="toggle-preview__state s2">Default</span>
              <div className="toggle-preview__pair toggle-preview__pair--spread">
                <Toggle
                  visualState="default"
                  checked={false}
                  label="Placeholder"
                />
                <Toggle
                  visualState="default"
                  checked
                  label="Placeholder"
                  labelPosition="left"
                />
              </div>
            </div>

            <div className="toggle-preview__row">
              <span className="toggle-preview__state s2">Hover</span>
              <div className="toggle-preview__pair toggle-preview__pair--spread">
                <Toggle
                  visualState="hover"
                  checked={false}
                  label="Placeholder"
                />
                <Toggle
                  visualState="hover"
                  checked
                  label="Placeholder"
                  labelPosition="left"
                />
              </div>
            </div>

            <div className="toggle-preview__row">
              <span className="toggle-preview__state s2">Focus</span>
              <div className="toggle-preview__pair toggle-preview__pair--spread">
                <Toggle
                  visualState="focus"
                  checked={false}
                  label="Placeholder"
                />
                <Toggle
                  visualState="focus"
                  checked
                  label="Placeholder"
                  labelPosition="left"
                />
              </div>
            </div>

            <div className="toggle-preview__row">
              <span className="toggle-preview__state s2">Disabled</span>
              <div className="toggle-preview__pair toggle-preview__pair--spread">
                <Toggle
                  visualState="disabled"
                  checked={false}
                  label="Placeholder"
                />
                <Toggle
                  visualState="disabled"
                  checked
                  label="Placeholder"
                  labelPosition="left"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="toggle-dimension">
          <h3>Dimension</h3>
          <div className="toggle-dimension__grid">
            <div className="toggle-dimension__item">
              <span className="type-label">54 x 32</span>
              <Toggle id="toggle-standalone" />
            </div>
            <div className="toggle-dimension__item">
              <span className="type-label">With Label</span>
              <Toggle
                defaultChecked
                label="Placeholder"
                id="toggle-right-label"
              />
            </div>
            <div className="toggle-dimension__item">
              <span className="type-label">Label Left</span>
              <Toggle
                defaultChecked
                label="Placeholder"
                labelPosition="left"
                id="toggle-left-label"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="typography-section">
        <h2>Radio Button</h2>

        <div className="toggle-preview">
          <div className="toggle-preview__panel">
            <div className="toggle-preview__row">
              <span className="toggle-preview__state s2">Default</span>
              <div className="toggle-preview__pair">
                <RadioButton visualState="default" checked={false} />
                <RadioButton visualState="default" checked />
              </div>
            </div>

            <div className="toggle-preview__row">
              <span className="toggle-preview__state s2">Hover</span>
              <div className="toggle-preview__pair">
                <RadioButton visualState="hover" checked={false} />
                <RadioButton visualState="hover" checked />
              </div>
            </div>

            <div className="toggle-preview__row">
              <span className="toggle-preview__state s2">Focus</span>
              <div className="toggle-preview__pair">
                <RadioButton visualState="focus" checked={false} />
                <RadioButton visualState="focus" checked />
              </div>
            </div>

            <div className="toggle-preview__row">
              <span className="toggle-preview__state s2">Disabled</span>
              <div className="toggle-preview__pair">
                <RadioButton visualState="disabled" checked={false} />
                <RadioButton visualState="disabled" checked />
              </div>
            </div>
          </div>

          <div className="toggle-preview__panel">
            <div className="toggle-preview__row">
              <span className="toggle-preview__state s2">Default</span>
              <div className="toggle-preview__pair toggle-preview__pair--spread">
                <RadioButton
                  visualState="default"
                  checked={false}
                  label="Placeholder"
                />
                <RadioButton
                  visualState="default"
                  checked
                  label="Placeholder"
                  labelPosition="left"
                />
              </div>
            </div>

            <div className="toggle-preview__row">
              <span className="toggle-preview__state s2">Hover</span>
              <div className="toggle-preview__pair toggle-preview__pair--spread">
                <RadioButton
                  visualState="hover"
                  checked={false}
                  label="Placeholder"
                />
                <RadioButton
                  visualState="hover"
                  checked
                  label="Placeholder"
                  labelPosition="left"
                />
              </div>
            </div>

            <div className="toggle-preview__row">
              <span className="toggle-preview__state s2">Focus</span>
              <div className="toggle-preview__pair toggle-preview__pair--spread">
                <RadioButton
                  visualState="focus"
                  checked={false}
                  label="Placeholder"
                />
                <RadioButton
                  visualState="focus"
                  checked
                  label="Placeholder"
                  labelPosition="left"
                />
              </div>
            </div>

            <div className="toggle-preview__row">
              <span className="toggle-preview__state s2">Disabled</span>
              <div className="toggle-preview__pair toggle-preview__pair--spread">
                <RadioButton
                  visualState="disabled"
                  checked={false}
                  label="Placeholder"
                />
                <RadioButton
                  visualState="disabled"
                  checked
                  label="Placeholder"
                  labelPosition="left"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="toggle-dimension">
          <h3>Dimension</h3>
          <div className="toggle-dimension__grid">
            <div className="toggle-dimension__item">
              <span className="type-label">20 x 20</span>
              <RadioButton id="radio-standalone" />
            </div>
            <div className="toggle-dimension__item">
              <span className="type-label">With Label</span>
              <RadioButton
                defaultChecked
                label="Placeholder"
                id="radio-right-label"
              />
            </div>
            <div className="toggle-dimension__item">
              <span className="type-label">Label Left</span>
              <RadioButton
                defaultChecked
                label="Placeholder"
                labelPosition="left"
                id="radio-left-label"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="typography-section">
        <h2>Dropdown</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-(--border) p-4">
            <p className="type-label">Tanpa Icon</p>
            <Dropdown
              id="dropdown-no-icon"
              placeholder="Pilih kategori"
              helperText="Pilih kategori chat yang ingin ditampilkan"
              hoverHelperText="Arahkan kursor lalu klik untuk membuka opsi"
              options={[
                { value: "belanja", label: "Belanja" },
                { value: "kerjaan", label: "Kerjaan" },
                { value: "pribadi", label: "Pribadi" },
              ]}
            />
          </div>

          <div className="rounded-2xl border border-(--border) p-4">
            <p className="type-label">Mixed Icon (Opsional)</p>
            <Dropdown
              id="dropdown-mixed-icon"
              placeholder="Pilih aksi"
              options={quickActionOptions}
              defaultValue="new-chat"
              helperText="Icon pada item bersifat opsional"
              hoverHelperText="Item tanpa icon tetap bisa dipilih"
            />
          </div>

          <div className="rounded-2xl border border-(--border) p-4">
            <p className="type-label">Trigger Icon (Kiri)</p>
            <Dropdown
              id="dropdown-trigger-left-icon"
              placeholder="Pilih favorit"
              leftIcon={StarIcon}
              options={[
                { value: "project1", label: "Project A" },
                { value: "project2", label: "Project B" },
                { value: "project3", label: "Project C" },
                { value: "project4", label: "Project D" },
                { value: "project5", label: "Project E" },
                { value: "project6", label: "Project F" },
              ]}
              helperText="Icon pada trigger button membantu visual hierarchy"
              hoverHelperText="Posisi icon bisa kiri atau kanan"
            />
          </div>

          <div className="rounded-2xl border border-(--border) p-4">
            <p className="type-label">Panel Variant (Search + Checkbox)</p>
            <Dropdown
              id="dropdown-panel-variant"
              variant="panel"
              placeholder="Placeholder"
              leftIcon={StarIcon}
              options={[
                {
                  value: "placeholder-1",
                  label: "Placeholder",
                  icon: StarIcon,
                },
                {
                  value: "placeholder-2",
                  label: "Placeholder",
                  icon: StarIcon,
                },
                {
                  value: "placeholder-3",
                  label: "Placeholder",
                  icon: StarIcon,
                },
                {
                  value: "placeholder-4",
                  label: "Placeholder",
                  icon: StarIcon,
                },
              ]}
              helperText="Varian ini mendukung search field dan checkbox indicator"
              hoverHelperText="Cocok untuk tampilan dropdown seperti referensi desain"
            />
          </div>

          <div className="rounded-2xl border border-(--border) p-4 md:col-span-2">
            <p className="type-label">Controlled + Nilai Terpilih</p>
            <div className="grid items-start gap-3">
              <Dropdown
                id="dropdown-controlled"
                value={selectedChatFilter}
                onChange={(option) =>
                  setSelectedChatFilter(option?.value ?? "")
                }
                options={filterOptions}
                placeholder="Filter chat"
                helperText="Gunakan dropdown untuk memfilter daftar chat"
                hoverHelperText="Saat hover, kamu bisa lihat keterangan tambahan"
              />
              <p className="b4 m-0 text-(--text-medium-emphasis)">
                Filter aktif:{" "}
                <strong>
                  {filterOptions.find(
                    (item) => item.value === selectedChatFilter,
                  )?.label ?? "Tidak ada"}
                </strong>
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="typography-section">
        <h2>Breadcrumbs</h2>
        <div className="rounded-2xl border-2 border-dashed border-(--color-primary-300) p-6">
          <Breadcrumbs items={breadcrumbItems} />
        </div>
      </section>

      <section className="typography-section">
        <h2>Alert</h2>
        <div className="mb-4 flex items-center gap-3">
          <Button
            variant="secondary"
            size="small"
            onClick={() => setAbsoluteAlertKey(Date.now())}
          >
            Coba Absolute Alert 3 Detik
          </Button>
          <p
            className="b4 m-0"
            style={{ color: "var(--text-medium-emphasis)" }}
          >
            Klik tombol untuk menampilkan alert di kanan atas selama 3 detik.
          </p>
        </div>

        {absoluteAlertKey ? (
          <Alert
            key={absoluteAlertKey}
            type="success"
            mode="absolute"
            duration={3000}
            title="Berhasil"
            description="Operasi berhasil diproses. Alert ini akan hilang otomatis dalam 3 detik."
            onClose={() => setAbsoluteAlertKey(0)}
          />
        ) : null}

        <div className="grid gap-4">
          <Alert
            type="general"
            title="Title"
            description="Dapatkan peringatan secara langsung beserta lencana notifikasi."
            onClose={() => {}}
          />
          <Alert
            type="info"
            title="Title"
            description="Dapatkan peringatan secara langsung beserta lencana notifikasi."
            onClose={() => {}}
          />
          <Alert
            type="success"
            title="Title"
            description="Dapatkan peringatan secara langsung beserta lencana notifikasi."
            onClose={() => {}}
          />
          <Alert
            type="warning"
            title="Title"
            description="Dapatkan peringatan secara langsung beserta lencana notifikasi."
            onClose={() => {}}
          />
          <Alert
            type="delete"
            title="Title"
            description="Dapatkan peringatan secara langsung beserta lencana notifikasi."
            onClose={() => {}}
          />
        </div>
      </section>
    </main>
  );
}

export default TypographyPage;
