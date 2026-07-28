import React, { useState } from "react";
import {
	AcademicCapIcon,
	BuildingLibraryIcon,
	InformationCircleIcon,
	StarIcon,
} from "@heroicons/react/24/outline";
import Accordion from "../components/accordion/Accordion";

const baseItems = [
	{
		key: "definition",
		title: "Apa itu Politeknik Negeri Sriwijaya",
		content:
			"Politeknik Negeri Sriwijaya (POLSRI) adalah institusi pendidikan tinggi vokasi yang berfokus pada pengembangan keterampilan praktis dan keahlian teknis di berbagai bidang, termasuk teknologi, bisnis, pariwisata, dan desain.",
	},
	{
		key: "jurusan",
		title: "Apa saja jurusan yang tersedia di POLSRI?",
		content:
			"POLSRI menawarkan berbagai jurusan seperti Teknik Sipil, Teknik Mesin, Teknik Elektro, Teknik Kimia, Akutansi, Administrasi Bisnis, Teknik Komputer, Manajemen Informatika, Bahasa dan Parawisata, Rekayasa Teknologi dan Bisnis Pertanian yang dirancang untuk memenuhi kebutuhan industri dan perkembangan teknologi. Setiap jurusan memiliki kurikulum yang terintegrasi dengan praktik industri untuk mempersiapkan lulusan menghadapi tantangan dunia kerja.",
	},
	{
		key: "visi-misi",
		title: "Apa visi dan misi POLSRI?",
		content:
			"Visi POLSRI adalah menjadi institusi pendidikan tinggi vokasi unggulan di Indonesia yang menghasilkan lulusan berkualitas tinggi dalam bidang teknologi dan bisnis. Misi POLSRI adalah menyelenggarakan pendidikan dan pengajaran yang berkualitas, melakukan penelitian dan pengabdian masyarakat, serta mengembangkan keterampilan praktis dan keahlian teknis bagi lulusannya.",
	},
];

const slottedItems = [
	{
		key: "release",
		title: "Release Notes",
		content: "Tersedia ringkasan perubahan dan catatan deployment terbaru.",
		startContent: React.createElement(StarIcon, {
			className: "h-4 w-4",
			"aria-hidden": true,
		}),
		endContent: React.createElement(
			"span",
			{
				className:
					"inline-flex rounded-full bg-(--color-primary-50) px-2 py-0.5 text-[11px] font-semibold text-(--text-active)",
			},
			"NEW",
		),
	},
	{
		key: "status",
		title: "Status Sistem",
		content: "Semua service berjalan normal dan tidak ada incident aktif.",
		startContent: React.createElement(InformationCircleIcon, {
			className: "h-4 w-4",
			"aria-hidden": true,
		}),
	},
];

const logoItems = [
	{
		key: "profil",
		title: "Profil Kampus",
		content:
			"POLSRI berfokus pada pendidikan vokasi yang relevan dengan kebutuhan industri dan penguatan kompetensi praktik mahasiswa.",
		startContent: React.createElement(BuildingLibraryIcon, {
			className: "h-5 w-5",
			"aria-hidden": true,
		}),
	},
	{
		key: "layanan",
		title: "Layanan Akademik",
		content:
			"Layanan akademik meliputi perwalian, jadwal perkuliahan, administrasi nilai, hingga kegiatan kemahasiswaan berbasis program studi.",
		startContent: React.createElement(AcademicCapIcon, {
			className: "h-5 w-5",
			"aria-hidden": true,
		}),
	},
];

export default {
	title: "Components/Accordion",
	component: Accordion,
	parameters: {
		layout: "padded",
		docs: {
			description: {
				component:
					"Accordion reusable dengan mode `single` dan `multiple`, mendukung `defaultExpandedKeys` (uncontrolled), `expandedKeys` + `onExpandedChange` (controlled), varian `light/solid`, serta slot `startContent` dan `endContent`.",
			},
		},
	},
	tags: ["autodocs"],
	args: {
		width: "100%",
		items: baseItems,
		selectionMode: "single",
		variant: "light",
	},
	argTypes: {
		width: {
			control: "text",
			description: "Lebar accordion. Default full width (`100%`).",
			table: { category: "Appearance", defaultValue: { summary: "100%" } },
		},
		items: {
			control: "object",
			description:
				"Daftar item accordion: `{ key?, title, content, disabled?, startContent?, endContent? }`.",
			table: { category: "Data" },
		},
		selectionMode: {
			control: "radio",
			options: ["single", "multiple"],
			description: "Mode ekspansi item.",
			table: { category: "Behavior", defaultValue: { summary: "single" } },
		},
		variant: {
			control: "radio",
			options: ["light", "solid"],
			description: "Varian visual container accordion.",
			table: { category: "Appearance", defaultValue: { summary: "light" } },
		},
		defaultExpandedKeys: {
			control: "object",
			description: "Key yang dibuka pertama kali (uncontrolled mode).",
			table: { category: "State" },
		},
		expandedKeys: {
			control: "object",
			description: "Key aktif untuk controlled mode.",
			table: { category: "State" },
		},
		onExpandedChange: {
			action: "expanded-change",
			description: "Callback ketika daftar key aktif berubah.",
			table: { category: "Events" },
		},
		className: {
			control: "text",
			description: "Class tambahan untuk root accordion.",
			table: { category: "Appearance" },
		},
	},
};

export const Playground = {
    args:{
        selectionMode:"single"
    }
};

export const Single = {
	args: {
		selectionMode: "single",
		defaultExpandedKeys: ["definition"],
	},
};

export const Multiple = {
	args: {
		selectionMode: "multiple",
		defaultExpandedKeys: ["definition", "jurusan"],
	},
};

export const SolidVariant = {
	args: {
		variant: "solid",
		defaultExpandedKeys: ["jurusan"],
	},
};

export const WithDisabledItem = {
	args: {
		items: [
			...baseItems,
			{
				key: "disabled-item",
				title: "Item disabled",
				content: "Item ini tidak bisa dibuka.",
				disabled: true,
			},
		],
	},
};

export const WithLogo = {
	args: {
		items: logoItems,
		defaultExpandedKeys: ["profil"],
	},
};