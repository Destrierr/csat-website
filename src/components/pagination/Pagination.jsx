import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
	ChevronDoubleLeftIcon,
	ChevronDoubleRightIcon,
	ChevronLeftIcon,
	ChevronRightIcon,
} from "@heroicons/react/24/outline";

function cn(...parts) {
	return parts.filter(Boolean).join(" ");
}

function range(start, end) {
	const length = end - start + 1;
	return Array.from({ length }, (_, i) => start + i);
}

// Menghasilkan daftar nomor halaman yang akan ditampilkan, dipadatkan dengan
// "..." kalau totalPages besar. Selalu menyertakan halaman pertama & terakhir
// (sebanyak `boundaryCount`), plus beberapa halaman di sekitar halaman aktif
// (sebanyak `siblingCount` di kiri & kanan).
//
// Contoh (siblingCount=1, boundaryCount=1):
//   totalPages=10, currentPage=1  -> [1, 2, 3, 4, 5, "...", 10]
//   totalPages=10, currentPage=5  -> [1, "...", 4, 5, 6, "...", 10]
//   totalPages=10, currentPage=8  -> [1, "...", 6, 7, 8, 9, 10]
//   totalPages=6                  -> [1, 2, 3, 4, 5, 6] (muat semua, tidak dipadatkan)
function getVisiblePages(currentPage, totalPages, siblingCount = 1, boundaryCount = 1) {
	// +5 = 2 slot ellipsis + halaman aktif + boundary kiri/kanan yang sudah
	// terhitung di leftSiblingIndex/rightSiblingIndex
	const totalPageNumbers = siblingCount * 2 + boundaryCount * 2 + 3;

	if (totalPageNumbers >= totalPages) {
		return range(1, totalPages);
	}

	const leftSiblingIndex = Math.max(currentPage - siblingCount, boundaryCount + 2);
	const rightSiblingIndex = Math.min(currentPage + siblingCount, totalPages - boundaryCount - 1);

	const showLeftEllipsis = leftSiblingIndex > boundaryCount + 2;
	const showRightEllipsis = rightSiblingIndex < totalPages - boundaryCount - 1;

	const firstPages = range(1, boundaryCount);
	const lastPages = range(totalPages - boundaryCount + 1, totalPages);

	if (!showLeftEllipsis && showRightEllipsis) {
		const leftItemCount = boundaryCount + siblingCount * 2 + 2;
		return [...range(1, leftItemCount), "...", ...lastPages];
	}

	if (showLeftEllipsis && !showRightEllipsis) {
		const rightItemCount = boundaryCount + siblingCount * 2 + 2;
		return [...firstPages, "...", ...range(totalPages - rightItemCount + 1, totalPages)];
	}

	// showLeftEllipsis && showRightEllipsis
	return [...firstPages, "...", ...range(leftSiblingIndex, rightSiblingIndex), "...", ...lastPages];
}

function Pagination({
	className = "",
	currentPage,
	defaultCurrentPage = 1,
	disabled = false,
	onPageChange,
	showFirstLast = true,
	siblingCount = 1,
	boundaryCount = 1,
	totalPages = 1,
	visualState = "default",
}) {
	const isControlled = currentPage !== undefined;
	const [internalPage, setInternalPage] = useState(defaultCurrentPage);

	const activePage = isControlled ? currentPage : internalPage;
	const safeTotalPages = Math.max(1, totalPages);
	const safeActivePage = Math.min(Math.max(activePage, 1), safeTotalPages);

	const pages = useMemo(
		() => getVisiblePages(safeActivePage, safeTotalPages, siblingCount, boundaryCount),
		[safeActivePage, safeTotalPages, siblingCount, boundaryCount],
	);

	const setPage = (nextPage) => {
		const clampedPage = Math.min(Math.max(nextPage, 1), safeTotalPages);
		if (!isControlled) {
			setInternalPage(clampedPage);
		}
		onPageChange?.(clampedPage);
	};

	const isFirstDisabled = disabled || safeActivePage === 1;
	const isLastDisabled = disabled || safeActivePage === safeTotalPages;
	const getMotionProps = () => {
		if (disabled) {
			return {};
		}

		return {
			whileHover: { scale: 1.03 },
			whileTap: { scale: 0.96 },
		};
	};

	const baseIconButtonClassName = cn(
		"inline-flex h-10 w-10 items-center justify-center rounded-full border border-transparent bg-transparent text-[#d4d4d4] transition-colors duration-150",
		"hover:bg-[#eaf4fa] hover:text-(--color-primary-500) focus:outline-none focus:border-[3px] focus:border-[#63c8f3] focus:ring-0 focus:bg-[#eaf4fa] focus:text-(--color-primary-500)",
		"disabled:cursor-not-allowed disabled:bg-transparent disabled:text-(--text-disabled) disabled:hover:bg-transparent disabled:hover:text-(--text-disabled)",
	);

	const basePageButtonClassName = cn(
		"inline-flex h-10 w-10 items-center justify-center rounded-full border border-transparent bg-transparent text-[14px] font-medium leading-4 text-[#d4d4d4] transition-colors duration-150",
		"hover:bg-[#eaf4fa] hover:text-(--color-primary-500) focus:outline-none focus:border-[3px] focus:border-[#63c8f3] focus:ring-0 focus:bg-[#eaf4fa] focus:text-(--color-primary-500)",
		"disabled:cursor-not-allowed disabled:bg-transparent disabled:text-(--text-disabled) disabled:hover:bg-transparent disabled:hover:text-(--text-disabled)",
	);

	const buttonMotionProps = getMotionProps();
	const pageButtonMotionProps = getMotionProps();

	return (
		<nav
			className={cn(
				"inline-flex w-full items-center justify-center gap-4",
				className,
			)}
			aria-label="Pagination"
		>
			{showFirstLast ? (
				<motion.button
					type="button"
					onClick={() => setPage(1)}
					disabled={disabled || isFirstDisabled}
					aria-label="Halaman pertama"
					className={baseIconButtonClassName}
					{...buttonMotionProps}
				>
					<ChevronDoubleLeftIcon className="h-4.5 w-4.5" aria-hidden="true" />
				</motion.button>
			) : null}

			<motion.button
				type="button"
				onClick={() => setPage(safeActivePage - 1)}
				disabled={disabled || isFirstDisabled}
				aria-label="Halaman sebelumnya"
				className={baseIconButtonClassName}
				{...buttonMotionProps}
			>
				<ChevronLeftIcon className="h-4.5 w-4.5" aria-hidden="true" />
			</motion.button>

			{pages.map((page, index) => {
				if (page === "...") {
					return (
						<span
							// eslint-disable-next-line react/no-array-index-key
							key={`ellipsis-${index}`}
							aria-hidden="true"
							className="inline-flex h-10 w-10 items-center justify-center text-[14px] font-medium text-(--text-disabled) select-none"
						>
							…
						</span>
					);
				}

				const isActive = page === safeActivePage;

				return (
					<motion.button
						key={page}
						type="button"
						onClick={() => setPage(page)}
						aria-current={isActive ? "page" : undefined}
						aria-label={`Halaman ${page}`}
						disabled={disabled}
						className={cn(
							basePageButtonClassName,
							isActive ? "border-transparent! bg-[#16A6E9]! text-white! shadow-none hover:bg-[#16A6E9]! hover:text-white! focus:border-transparent! focus:bg-[#16A6E9]! focus:text-white!" : "",
						)}
						{...pageButtonMotionProps}
					>
						{page}
					</motion.button>
				);
			})}

			<motion.button
				type="button"
				onClick={() => setPage(safeActivePage + 1)}
				disabled={disabled || isLastDisabled}
				aria-label="Halaman berikutnya"
				className={baseIconButtonClassName}
				{...buttonMotionProps}
			>
				<ChevronRightIcon className="h-4.5 w-4.5" aria-hidden="true" />
			</motion.button>

			{showFirstLast ? (
				<motion.button
					type="button"
					onClick={() => setPage(safeTotalPages)}
					disabled={disabled || isLastDisabled}
					aria-label="Halaman terakhir"
					className={baseIconButtonClassName}
					{...buttonMotionProps}
				>
					<ChevronDoubleRightIcon className="h-4.5 w-4.5" aria-hidden="true" />
				</motion.button>
			) : null}
		</nav>
	);
}

export default Pagination;