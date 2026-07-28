import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import Modal from "../Modal";
import Input from "../../input/Input";
import Button from "../../button/Button";
import Dropdown from "../../dropdown/Dropdown";
import { getRoleService } from "../../../services/superadmin/role/crudRole";
import { getCabangService } from "../../../services/superadmin/cabang/crudCabang";

const statusOptions = [
  { label: "Aktif",    value: "ACTIVE"   },
  { label: "Nonaktif", value: "INACTIVE" },
];

const initialForm = {
  id: null,
  name: "",
  email: "",
  username: "",
  password: "",
  mobilenumber: "",
  roleid: null,
  branchid: null,
  status: null,
};

function ModalEditUserCabang({ open, onClose, onSubmit, data }) {
  const [form, setForm] = useState(initialForm);

  // Fetch role dari API
  const { data: roleData, isLoading: isLoadingRole } = useQuery({
    queryKey: ["roles"],
    queryFn: () => getRoleService({ limit: 100, offset: 0, status: "" }),
    enabled: open,
  });

  // Fetch cabang dari API
  const { data: cabangData, isLoading: isLoadingCabang } = useQuery({
    queryKey: ["branches"],
    queryFn: () => getCabangService({ limit: 100, offset: 0 }),
    enabled: open,
  });

  const roleOptions = (roleData?.data?.dataRole ?? [])
    .filter((r) => r.status === "ACTIVE")
    .map((r) => ({
      label: r.rolename.charAt(0) + r.rolename.slice(1).toLowerCase(),
      value: r.id, // UUID
    }));

  const cabangOptions = (cabangData?.data?.dataBranch ?? [])
    .filter((c) => c.status === "ACTIVE")
    .map((c) => ({
      label: c.name,
      value: c.id, // UUID
    }));

  useEffect(() => {
    if (open && data) {
      // roleid & branchid dicari dari options berdasarkan rolename/branchname
      // karena response getUser tidak mengembalikan UUID role/cabang, cuma namanya
      const matchedRole = roleOptions.find(
        (r) => r.label.toUpperCase() === data.rolename?.toUpperCase()
      );
      const matchedCabang = cabangOptions.find(
        (c) => c.label === data.branchname
      );

      setForm({
        id: data.id ?? null,
        name: data.name ?? "",
        email: data.email ?? "",
        username: data.username ?? "",
        password: "", 
        mobilenumber: data.mobilenumber ?? "",
        roleid: matchedRole?.value ?? null,
        branchid: matchedCabang?.value ?? null,
        status: data.status ?? null,
      });
    }
  }, [open, data, roleOptions.length, cabangOptions.length]);
  // roleOptions.length & cabangOptions.length sebagai dependency
  // supaya useEffect re-run setelah data role/cabang dari API selesai di-fetch

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleClose = () => {
    setForm(initialForm);
    onClose?.();
  };

  const handleSubmit = () => {
    onSubmit?.(form);
  };

  const isValid =
    form.name &&
    form.email &&
    form.username &&
    form.password &&
    form.mobilenumber &&
    form.roleid &&
    form.branchid &&
    form.status;

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Edit User"
      size="xl"
      footer={
        <>
          <Button variant="secondary" size="medium" onClick={handleClose}>
            Batal
          </Button>
          <Button
            variant="primary"
            size="medium"
            onClick={handleSubmit}
            disabled={!isValid}
          >
            Simpan
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4 max-h-[60vh] overflow-y-auto pr-1">
        <Input
          label="Nama"
          placeholder="Isikan nama lengkap user"
          value={form.name}
          onChange={handleChange("name")}
          helperText=""
          size="medium"
          state="default"
        />
        <Input
          label="Username"
          placeholder="Isikan username user"
          value={form.username}
          onChange={handleChange("username")}
          helperText=""
          size="medium"
          state="default"
        />
        <Input
          label="Email"
          placeholder="Masukkan alamat email user"
          value={form.email}
          onChange={handleChange("email")}
          helperText=""
          size="medium"
          state="default"
        />
        <Input
          label="Password"
          placeholder="Masukkan password baru"
          value={form.password}
          onChange={handleChange("password")}
          helperText="Isi password baru jika ingin menggantinya"
          size="medium"
          state="default"
          type="password"
          autoComplete="new-password"
        />
        <Input
          label="Nomor Telepon"
          placeholder="Masukkan nomor telepon user"
          value={form.mobilenumber}
          onChange={handleChange("mobilenumber")}
          helperText=""
          size="medium"
          state="default"
        />

        {/* Dropdown Role */}
        <div className="flex flex-col gap-1.5">
          <label className="b4 font-medium text-(--text-high-emphasis)">Role</label>
          <Dropdown
            options={roleOptions}
            value={form.roleid}
            onChange={(option) =>
              setForm((prev) => ({ ...prev, roleid: option ? option.value : null }))
            }
            placeholder={isLoadingRole ? "Memuat role..." : "Pilih role"}
            width="100%"
            disabled={isLoadingRole}
          />
        </div>

        {/* Dropdown Cabang */}
        <div className="flex flex-col gap-1.5">
          <label className="b4 font-medium text-(--text-high-emphasis)">Cabang</label>
          <Dropdown
            options={cabangOptions}
            value={form.branchid}
            onChange={(option) =>
              setForm((prev) => ({ ...prev, branchid: option ? option.value : null }))
            }
            placeholder={isLoadingCabang ? "Memuat cabang..." : "Pilih cabang"}
            width="100%"
            disabled={isLoadingCabang}
          />
        </div>

        {/* Dropdown Status */}
        <div className="flex flex-col gap-1.5">
          <label className="b4 font-medium text-(--text-high-emphasis)">Status</label>
          <Dropdown
            options={statusOptions}
            value={form.status}
            onChange={(option) =>
              setForm((prev) => ({ ...prev, status: option ? option.value : null }))
            }
            placeholder="Pilih status user"
            width="100%"
          />
        </div>
      </div>
    </Modal>
  );
}

export default ModalEditUserCabang;