import { useState, useRef, useEffect } from "react";
import useDB from "../../hooks/useDB";
import Navbar from "../../components/shared/Navbar";
import Footer from "../../components/shared/Footer";

// sekolahList tidak lagi statis — diambil dari DB (seedData.js) via useDB
// Gunakan hook useSekolahList() di setiap komponen yang butuh data ini
function useSekolahList() {
  const db = useDB();
  const [list, setList] = useState([]);
  useEffect(() => {
    const raw = db.getAll("sekolah");
    const sorted = raw.sort((a, b) => {
      const ORDER = { TK: 0, SD: 1, SMP: 2, SMA: 3 };
      return (ORDER[a.jenjang] ?? 99) - (ORDER[b.jenjang] ?? 99);
    });
    setList(sorted);
  }, []);
  return list;
}

const PEKERJAAN_LIST = [
  "PNS / ASN", "TNI / Polri", "Karyawan Swasta", "Wiraswasta / Pedagang",
  "Petani / Nelayan", "Buruh Harian", "Tenaga Kesehatan", "Tenaga Pendidik",
  "Tidak Bekerja / Ibu Rumah Tangga", "Lainnya",
];

const JENJANG_ORDER = ["TK", "SD", "SMP", "SMA"];

// ── Helpers ────────────────────────────────────────────────────────────────────
function formatTanggal(str) {
  if (!str) return "-";
  const [y, m, d] = str.split("-");
  const bln = ["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"];
  return `${parseInt(d)} ${bln[parseInt(m) - 1]} ${y}`;
}

function formatWA(val) {
  let digits = val.replace(/\D/g, "");
  if (digits.startsWith("0")) digits = "62" + digits.slice(1);
  return digits;
}

// ── Field Components ──────────────────────────────────────────────────────────
function FieldGroup({ label, required, hint, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium text-stone-800">
        {label}{required && <span className="text-rose-500 ml-0.5">*</span>}
      </label>
      {hint && <p className="text-xs text-stone-400 -mt-0.5">{hint}</p>}
      {children}
    </div>
  );
}

function Input({ value, onChange, placeholder, type = "text", error, ...rest }) {
  return (
    <>
      <input
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className={`w-full px-4 py-2.5 text-sm bg-white border rounded-xl text-stone-900 placeholder:text-stone-300 transition-all outline-none focus:ring-2 focus:ring-emerald-200 focus:border-emerald-400 ${
          error ? "border-rose-300 bg-rose-50/30" : "border-stone-200 hover:border-stone-300"
        }`}
        {...rest}
      />
      {error && <p className="text-xs text-rose-500 mt-0.5">{error}</p>}
    </>
  );
}

function Select({ value, onChange, children, error }) {
  return (
    <>
      <select
        value={value}
        onChange={e => onChange(e.target.value)}
        className={`w-full px-4 py-2.5 text-sm bg-white border rounded-xl text-stone-900 transition-all outline-none focus:ring-2 focus:ring-emerald-200 focus:border-emerald-400 appearance-none cursor-pointer ${
          !value ? "text-stone-300" : "text-stone-900"
        } ${error ? "border-rose-300 bg-rose-50/30" : "border-stone-200 hover:border-stone-300"}`}
      >
        {children}
      </select>
      {error && <p className="text-xs text-rose-500 mt-0.5">{error}</p>}
    </>
  );
}

// ── Step Indicator ────────────────────────────────────────────────────────────
function StepDot({ active, done, label, n }) {
  return (
    <div className="flex flex-col items-center gap-1.5 flex-1">
      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold transition-all duration-300 ${
        done ? "bg-emerald-700 text-white" :
        active ? "bg-emerald-900 text-white ring-4 ring-emerald-100" :
        "bg-stone-100 text-stone-400"
      }`}>
        {done
          ? <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5"><path d="M5 13l4 4L19 7"/></svg>
          : n
        }
      </div>
      <span className={`text-xs hidden sm:block text-center leading-tight ${active ? "text-emerald-900 font-semibold" : "text-stone-400"}`}>{label}</span>
    </div>
  );
}

// ── TAB 1: FORM PENDAFTARAN ───────────────────────────────────────────────────
const STEPS_FORM = ["Data Siswa", "Data Orang Tua", "Pilihan Sekolah", "Konfirmasi"];

function FormPendaftaran() {
  const db = useDB();
  const sekolahList = useSekolahList();
  const [step, setStep] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [savedData, setSavedData] = useState(null);

  const [form, setForm] = useState({
    nama_lengkap: "", jenis_kelamin: "", tgl_lahir: "", kota_lahir: "",
    alamat: "", nama_ayah: "", nama_ibu: "", no_wa: "",
    pekerjaan_ortu: "", jenjang: "", sekolah_id: "",
    status: "pending",
  });
  const [errors, setErrors] = useState({});

  function setField(key, val) {
    setForm(f => ({ ...f, [key]: val }));
    setErrors(e => ({ ...e, [key]: "" }));
  }

  const filteredSekolah = sekolahList.filter(s => s.jenjang === form.jenjang);

  function validate() {
    const errs = {};
    if (step === 0) {
      if (!form.nama_lengkap.trim()) errs.nama_lengkap = "Nama lengkap wajib diisi";
      if (!form.jenis_kelamin) errs.jenis_kelamin = "Pilih jenis kelamin";
      if (!form.tgl_lahir) errs.tgl_lahir = "Tanggal lahir wajib diisi";
      if (!form.kota_lahir.trim()) errs.kota_lahir = "Tempat lahir wajib diisi";
      if (!form.alamat.trim()) errs.alamat = "Alamat wajib diisi";
    } else if (step === 1) {
      if (!form.nama_ayah.trim()) errs.nama_ayah = "Nama ayah wajib diisi";
      if (!form.nama_ibu.trim()) errs.nama_ibu = "Nama ibu wajib diisi";
      if (!form.no_wa.trim()) errs.no_wa = "Nomor WhatsApp wajib diisi";
      else if (form.no_wa.replace(/\D/g,"").length < 9) errs.no_wa = "Nomor WA tidak valid";
      if (!form.pekerjaan_ortu) errs.pekerjaan_ortu = "Pilih pekerjaan orang tua";
    } else if (step === 2) {
      if (!form.jenjang) errs.jenjang = "Pilih jenjang sekolah";
      if (!form.sekolah_id) errs.sekolah_id = "Pilih unit sekolah";
    }
    return errs;
  }

  function next() {
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setStep(s => s + 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function back() {
    setStep(s => s - 1);
    setErrors({});
  }

  function submit() {
    const data = {
      ...form,
      id: db.generateId("ppdb"),
      no_wa: formatWA(form.no_wa),
      created_at: new Date().toISOString().split("T")[0],
    };
    db.insert("ppdb", data);
    setSavedData(data);
    setSubmitted(true);
  }

  if (submitted && savedData) {
    return <SuccessScreen data={savedData} onReset={() => {
      setSubmitted(false);
      setForm({ nama_lengkap:"",jenis_kelamin:"",tgl_lahir:"",kota_lahir:"",alamat:"",nama_ayah:"",nama_ibu:"",no_wa:"",pekerjaan_ortu:"",jenjang:"",sekolah_id:"",status:"pending" });
      setStep(0);
    }} />;
  }

  const namaSekolah = sekolahList.find(s => s.id === form.sekolah_id)?.nama || "-";

  return (
    <div>
      {/* Step Indicator */}
      <div className="flex items-center gap-0 mb-10">
        {STEPS_FORM.map((label, i) => (
          <div key={i} className="flex items-center flex-1 last:flex-none">
            <StepDot n={i + 1} label={label} active={step === i} done={step > i} />
            {i < STEPS_FORM.length - 1 && (
              <div className={`flex-1 h-px mx-1 transition-all duration-500 ${step > i ? "bg-emerald-400" : "bg-stone-100"}`} />
            )}
          </div>
        ))}
      </div>

      {/* STEP 0 — Data Siswa */}
      {step === 0 && (
        <div className="flex flex-col gap-5">
          <div className="mb-2">
            <h3 className="font-serif text-xl font-bold text-stone-900 mb-1">Data Calon Siswa</h3>
            <p className="text-sm text-stone-400">Isi dengan data sesuai akta kelahiran atau kartu keluarga.</p>
          </div>

          <FieldGroup label="Nama Lengkap" required>
            <Input value={form.nama_lengkap} onChange={v => setField("nama_lengkap", v)}
              placeholder="Sesuai akta kelahiran" error={errors.nama_lengkap} />
          </FieldGroup>

          <FieldGroup label="Jenis Kelamin" required>
            <div className="flex gap-3">
              {["Laki-laki", "Perempuan"].map(jk => (
                <button key={jk} type="button" onClick={() => setField("jenis_kelamin", jk)}
                  className={`flex-1 py-2.5 rounded-xl border text-sm font-medium transition-all ${
                    form.jenis_kelamin === jk
                      ? "bg-emerald-900 text-white border-emerald-900"
                      : "border-stone-200 text-stone-600 hover:border-stone-300 bg-white"
                  }`}>
                  {jk === "Laki-laki" ? "♂ Laki-laki" : "♀ Perempuan"}
                </button>
              ))}
            </div>
            {errors.jenis_kelamin && <p className="text-xs text-rose-500">{errors.jenis_kelamin}</p>}
          </FieldGroup>

          <div className="grid grid-cols-2 gap-4">
            <FieldGroup label="Tempat Lahir" required>
              <Input value={form.kota_lahir} onChange={v => setField("kota_lahir", v)}
                placeholder="Kota/Kabupaten" error={errors.kota_lahir} />
            </FieldGroup>
            <FieldGroup label="Tanggal Lahir" required>
              <Input type="date" value={form.tgl_lahir} onChange={v => setField("tgl_lahir", v)}
                error={errors.tgl_lahir} />
            </FieldGroup>
          </div>

          <FieldGroup label="Alamat Lengkap" required hint="RT/RW, Kelurahan, Kecamatan, Kabupaten">
            <textarea
              value={form.alamat}
              onChange={e => setField("alamat", e.target.value)}
              placeholder="Jl. / Gang / Dusun, RT/RW, Kelurahan..."
              rows={3}
              className={`w-full px-4 py-2.5 text-sm bg-white border rounded-xl text-stone-900 placeholder:text-stone-300 transition-all outline-none focus:ring-2 focus:ring-emerald-200 focus:border-emerald-400 resize-none ${
                errors.alamat ? "border-rose-300" : "border-stone-200 hover:border-stone-300"
              }`}
            />
            {errors.alamat && <p className="text-xs text-rose-500">{errors.alamat}</p>}
          </FieldGroup>
        </div>
      )}

      {/* STEP 1 — Data Orang Tua */}
      {step === 1 && (
        <div className="flex flex-col gap-5">
          <div className="mb-2">
            <h3 className="font-serif text-xl font-bold text-stone-900 mb-1">Data Orang Tua / Wali</h3>
            <p className="text-sm text-stone-400">Nomor WhatsApp akan digunakan untuk konfirmasi dan cek status pendaftaran.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FieldGroup label="Nama Ayah" required>
              <Input value={form.nama_ayah} onChange={v => setField("nama_ayah", v)}
                placeholder="Nama lengkap ayah" error={errors.nama_ayah} />
            </FieldGroup>
            <FieldGroup label="Nama Ibu" required>
              <Input value={form.nama_ibu} onChange={v => setField("nama_ibu", v)}
                placeholder="Nama lengkap ibu" error={errors.nama_ibu} />
            </FieldGroup>
          </div>

          <FieldGroup label="Nomor WhatsApp Aktif" required hint="Gunakan nomor yang aktif — notifikasi status dikirim ke nomor ini">
            <div className="flex gap-2 items-start">
              <div className="flex items-center gap-1.5 px-3 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-sm text-stone-500 whitespace-nowrap flex-shrink-0">
                <span>🇮🇩</span> +62
              </div>
              <div className="flex-1">
                <Input value={form.no_wa} onChange={v => setField("no_wa", v)}
                  placeholder="8xx-xxxx-xxxx" type="tel" error={errors.no_wa} />
              </div>
            </div>
          </FieldGroup>

          <FieldGroup label="Pekerjaan Orang Tua" required hint="Pilih pekerjaan utama salah satu orang tua">
            <Select value={form.pekerjaan_ortu} onChange={v => setField("pekerjaan_ortu", v)} error={errors.pekerjaan_ortu}>
              <option value="">-- Pilih Pekerjaan --</option>
              {PEKERJAAN_LIST.map(p => <option key={p} value={p}>{p}</option>)}
            </Select>
          </FieldGroup>
        </div>
      )}

      {/* STEP 2 — Pilihan Sekolah */}
      {step === 2 && (
        <div className="flex flex-col gap-6">
          <div className="mb-2">
            <h3 className="font-serif text-xl font-bold text-stone-900 mb-1">Pilihan Sekolah</h3>
            <p className="text-sm text-stone-400">Pilih jenjang terlebih dahulu, lalu tentukan unit sekolah yang dituju.</p>
          </div>

          <FieldGroup label="Jenjang Pendidikan" required>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {JENJANG_ORDER.map(jj => {
                const sekolahCount = sekolahList.filter(s => s.jenjang === jj).length;
                const colorMap = { TK:"emerald", SD:"sky", SMP:"amber", SMA:"violet" };
                const c = colorMap[jj] || "stone";
                const active = form.jenjang === jj;
                return (
                  <button key={jj} type="button"
                    onClick={() => { setField("jenjang", jj); setField("sekolah_id", ""); }}
                    className={`flex flex-col items-center justify-center gap-1.5 py-4 rounded-2xl border-2 transition-all ${
                      active
                        ? `border-${c}-400 bg-${c}-50`
                        : "border-stone-100 bg-white hover:border-stone-200"
                    }`}>
                    <span className={`text-xl font-serif font-bold ${active ? `text-${c}-800` : "text-stone-400"}`}>{jj}</span>
                    <span className={`text-xs ${active ? `text-${c}-600` : "text-stone-300"}`}>{sekolahCount} unit</span>
                  </button>
                );
              })}
            </div>
            {errors.jenjang && <p className="text-xs text-rose-500 mt-1">{errors.jenjang}</p>}
          </FieldGroup>

          {form.jenjang && (
            <FieldGroup label="Unit Sekolah" required>
              <div className="flex flex-col gap-2.5">
                {filteredSekolah.map(s => (
                  <button key={s.id} type="button"
                    onClick={() => setField("sekolah_id", s.id)}
                    className={`flex items-center justify-between gap-3 px-5 py-4 rounded-xl border-2 text-left transition-all ${
                      form.sekolah_id === s.id
                        ? "border-emerald-500 bg-emerald-50"
                        : "border-stone-100 bg-white hover:border-stone-200"
                    }`}>
                    <div>
                      <p className={`text-sm font-semibold ${form.sekolah_id === s.id ? "text-emerald-900" : "text-stone-800"}`}>{s.nama}</p>
                      <p className="text-xs text-stone-400 mt-0.5">Jenjang {s.jenjang} — Malinau, Kalimantan Utara</p>
                    </div>
                    <div className={`w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-all ${
                      form.sekolah_id === s.id ? "border-emerald-500 bg-emerald-500" : "border-stone-200"
                    }`}>
                      {form.sekolah_id === s.id && (
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3"><path d="M5 13l4 4L19 7"/></svg>
                      )}
                    </div>
                  </button>
                ))}
              </div>
              {errors.sekolah_id && <p className="text-xs text-rose-500 mt-1">{errors.sekolah_id}</p>}
            </FieldGroup>
          )}
        </div>
      )}

      {/* STEP 3 — Konfirmasi */}
      {step === 3 && (
        <div className="flex flex-col gap-6">
          <div className="mb-2">
            <h3 className="font-serif text-xl font-bold text-stone-900 mb-1">Periksa Kembali Data Anda</h3>
            <p className="text-sm text-stone-400">Pastikan semua informasi sudah benar sebelum mengirim formulir.</p>
          </div>

          <div className="space-y-4">
            <div className="bg-stone-50 rounded-2xl border border-stone-100 overflow-hidden">
              <div className="flex items-center justify-between px-5 py-3 border-b border-stone-100">
                <span className="text-xs font-bold tracking-widest uppercase text-stone-400">Data Siswa</span>
                <button onClick={() => setStep(0)} className="text-xs text-emerald-700 font-semibold hover:text-emerald-900">Ubah</button>
              </div>
              <div className="px-5 py-4 grid grid-cols-1 sm:grid-cols-2 gap-y-3 gap-x-8">
                {[
                  ["Nama Lengkap", form.nama_lengkap],
                  ["Jenis Kelamin", form.jenis_kelamin],
                  ["Tempat, Tgl Lahir", `${form.kota_lahir}, ${formatTanggal(form.tgl_lahir)}`],
                  ["Alamat", form.alamat],
                ].map(([k, v]) => (
                  <div key={k}>
                    <p className="text-xs text-stone-400 mb-0.5">{k}</p>
                    <p className="text-sm font-medium text-stone-900">{v || "-"}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-stone-50 rounded-2xl border border-stone-100 overflow-hidden">
              <div className="flex items-center justify-between px-5 py-3 border-b border-stone-100">
                <span className="text-xs font-bold tracking-widest uppercase text-stone-400">Data Orang Tua</span>
                <button onClick={() => setStep(1)} className="text-xs text-emerald-700 font-semibold hover:text-emerald-900">Ubah</button>
              </div>
              <div className="px-5 py-4 grid grid-cols-1 sm:grid-cols-2 gap-y-3 gap-x-8">
                {[
                  ["Nama Ayah", form.nama_ayah],
                  ["Nama Ibu", form.nama_ibu],
                  ["No. WhatsApp", form.no_wa],
                  ["Pekerjaan Ortu", form.pekerjaan_ortu],
                ].map(([k, v]) => (
                  <div key={k}>
                    <p className="text-xs text-stone-400 mb-0.5">{k}</p>
                    <p className="text-sm font-medium text-stone-900">{v || "-"}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-stone-50 rounded-2xl border border-stone-100 overflow-hidden">
              <div className="flex items-center justify-between px-5 py-3 border-b border-stone-100">
                <span className="text-xs font-bold tracking-widest uppercase text-stone-400">Pilihan Sekolah</span>
                <button onClick={() => setStep(2)} className="text-xs text-emerald-700 font-semibold hover:text-emerald-900">Ubah</button>
              </div>
              <div className="px-5 py-4 grid grid-cols-1 sm:grid-cols-2 gap-y-3">
                <div>
                  <p className="text-xs text-stone-400 mb-0.5">Jenjang</p>
                  <p className="text-sm font-medium text-stone-900">{form.jenjang || "-"}</p>
                </div>
                <div>
                  <p className="text-xs text-stone-400 mb-0.5">Unit Sekolah</p>
                  <p className="text-sm font-medium text-stone-900">{namaSekolah}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 flex gap-3">
            <span className="text-amber-500 flex-shrink-0 mt-0.5">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/></svg>
            </span>
            <p className="text-xs text-amber-700 leading-relaxed">
              Dengan mengirim formulir ini, Anda menyetujui bahwa data yang diisi adalah benar dan dapat diverifikasi. Tim kami akan menghubungi nomor WhatsApp yang terdaftar untuk konfirmasi jadwal selanjutnya.
            </p>
          </div>
        </div>
      )}

      {/* Navigation Buttons */}
      <div className={`flex mt-8 ${step > 0 ? "justify-between" : "justify-end"}`}>
        {step > 0 && (
          <button onClick={back}
            className="flex items-center gap-2 text-sm font-medium text-stone-500 hover:text-stone-900 transition-colors px-4 py-2.5 rounded-xl hover:bg-stone-50">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 18l-6-6 6-6"/></svg>
            Kembali
          </button>
        )}
        {step < 3 ? (
          <button onClick={next}
            className="flex items-center gap-2 bg-emerald-900 text-white text-sm font-semibold px-7 py-2.5 rounded-xl hover:bg-emerald-800 transition-colors">
            Lanjutkan
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 18l6-6-6-6"/></svg>
          </button>
        ) : (
          <button onClick={submit}
            className="flex items-center gap-2 bg-emerald-900 text-white text-sm font-semibold px-7 py-2.5 rounded-xl hover:bg-emerald-800 transition-colors">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81 19.79 19.79 0 01.77 1.2 2 2 0 012.77.01h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.91 7.91a16 16 0 006.08 6.08l1.07-1.07a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/></svg>
            Kirim Pendaftaran
          </button>
        )}
      </div>
    </div>
  );
}

// ── Success Screen ────────────────────────────────────────────────────────────
function SuccessScreen({ data, onReset }) {
  const sekolahList = useSekolahList();
  const namaSekolah = sekolahList.find(s => s.id === data.sekolah_id)?.nama || "-";
  const printRef = useRef(null);

  function handleDownload() {
    const html = `
      <!DOCTYPE html><html><head>
      <meta charset="UTF-8">
      <title>Bukti Pendaftaran PPDB — ${data.nama_lengkap}</title>
      <style>
        * { box-sizing:border-box; margin:0; padding:0; }
        body { font-family:'Segoe UI',sans-serif; color:#1c1917; background:#fff; padding:32px; }
        .header { display:flex; align-items:center; gap:12px; border-bottom:2px solid #064e3b; padding-bottom:16px; margin-bottom:24px; }
        .logo { width:36px; height:36px; background:#064e3b; border-radius:8px; display:flex; align-items:center; justify-content:center; }
        .org h1 { font-size:16px; font-weight:700; color:#064e3b; }
        .org p { font-size:11px; color:#78716c; }
        .badge { display:inline-block; background:#ecfdf5; color:#065f46; font-size:10px; font-weight:700; padding:4px 12px; border-radius:20px; border:1px solid #a7f3d0; margin-bottom:20px; letter-spacing:.06em; text-transform:uppercase; }
        h2 { font-size:20px; font-weight:700; color:#064e3b; margin-bottom:6px; }
        .sub { font-size:12px; color:#78716c; margin-bottom:24px; }
        .section { margin-bottom:20px; }
        .section-title { font-size:10px; font-weight:700; letter-spacing:.1em; text-transform:uppercase; color:#a8a29e; border-bottom:1px solid #f5f5f4; padding-bottom:8px; margin-bottom:12px; }
        .grid { display:grid; grid-template-columns:1fr 1fr; gap:12px 32px; }
        .field label { font-size:10px; color:#a8a29e; display:block; margin-bottom:2px; }
        .field p { font-size:13px; font-weight:600; color:#1c1917; }
        .status { display:inline-flex; align-items:center; gap:6px; background:#fef9c3; color:#854d0e; font-size:11px; font-weight:700; padding:8px 16px; border-radius:8px; border:1px solid #fde68a; margin-top:20px; }
        .footer { margin-top:32px; border-top:1px solid #f5f5f4; padding-top:16px; font-size:10px; color:#a8a29e; display:flex; justify-content:space-between; }
      </style>
      </head><body>
      <div class="header">
        <div class="logo">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.2"><path d="M12 3L2 9l10 6 10-6-10-6z"/><path d="M2 17l10 6 10-6"/></svg>
        </div>
        <div class="org">
          <h1>Yayasan LPIH Malinau</h1>
          <p>Lembaga Pendidikan Islam — Kabupaten Malinau, Kalimantan Utara</p>
        </div>
      </div>
      <div class="badge">Bukti Pendaftaran PPDB 2026/2027</div>
      <h2>Formulir Pendaftaran Siswa Baru</h2>
      <p class="sub">Diterima pada ${new Date().toLocaleDateString("id-ID",{weekday:"long",year:"numeric",month:"long",day:"numeric"})}</p>
      <div class="section">
        <div class="section-title">Data Calon Siswa</div>
        <div class="grid">
          <div class="field"><label>Nama Lengkap</label><p>${data.nama_lengkap}</p></div>
          <div class="field"><label>Jenis Kelamin</label><p>${data.jenis_kelamin}</p></div>
          <div class="field"><label>Tempat Lahir</label><p>${data.kota_lahir}</p></div>
          <div class="field"><label>Tanggal Lahir</label><p>${formatTanggal(data.tgl_lahir)}</p></div>
          <div class="field" style="grid-column:1/-1"><label>Alamat</label><p>${data.alamat}</p></div>
        </div>
      </div>
      <div class="section">
        <div class="section-title">Data Orang Tua / Wali</div>
        <div class="grid">
          <div class="field"><label>Nama Ayah</label><p>${data.nama_ayah}</p></div>
          <div class="field"><label>Nama Ibu</label><p>${data.nama_ibu}</p></div>
          <div class="field"><label>No. WhatsApp</label><p>+${data.no_wa}</p></div>
          <div class="field"><label>Pekerjaan</label><p>${data.pekerjaan_ortu}</p></div>
        </div>
      </div>
      <div class="section">
        <div class="section-title">Pilihan Sekolah</div>
        <div class="grid">
          <div class="field"><label>Jenjang</label><p>${data.jenjang}</p></div>
          <div class="field"><label>Unit Sekolah</label><p>${namaSekolah}</p></div>
        </div>
      </div>
      <div class="status">⏳ Status: Menunggu Verifikasi</div>
      <div class="footer">
        <span>ID Pendaftaran: ${data.id}</span>
        <span>Dicetak: ${new Date().toLocaleString("id-ID")}</span>
      </div>
      </body></html>
    `;
    const win = window.open("", "_blank");
    win.document.write(html);
    win.document.close();
    setTimeout(() => { win.print(); }, 600);
  }

  return (
    <div className="text-center py-8">
      <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-5">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#065f46" strokeWidth="2.5"><path d="M5 13l4 4L19 7"/></svg>
      </div>
      <h3 className="font-serif text-2xl font-bold text-stone-900 mb-2">Pendaftaran Terkirim!</h3>
      <p className="text-sm text-stone-500 max-w-sm mx-auto mb-8 leading-relaxed">
        Formulir pendaftaran atas nama <strong className="text-stone-800">{data.nama_lengkap}</strong> telah kami terima. Tim yayasan akan menghubungi nomor WhatsApp <strong className="text-stone-800">+{data.no_wa}</strong> dalam 1–3 hari kerja.
      </p>

      <div className="bg-stone-50 rounded-2xl border border-stone-100 p-5 text-left max-w-sm mx-auto mb-6">
        <p className="text-xs font-bold tracking-widest uppercase text-stone-400 mb-3">Ringkasan</p>
        {[
          ["Calon Siswa", data.nama_lengkap],
          ["Jenjang", data.jenjang],
          ["Sekolah", namaSekolah],
          ["Status", "⏳ Menunggu Verifikasi"],
        ].map(([k, v]) => (
          <div key={k} className="flex justify-between py-1.5 border-b border-stone-100 last:border-0">
            <span className="text-xs text-stone-400">{k}</span>
            <span className={`text-xs font-semibold ${v.includes("Menunggu") ? "text-amber-600" : "text-stone-800"}`}>{v}</span>
          </div>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <button onClick={handleDownload}
          className="flex items-center justify-center gap-2 bg-emerald-900 text-white text-sm font-semibold px-6 py-2.5 rounded-xl hover:bg-emerald-800 transition-colors">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>
          Unduh Bukti PDF
        </button>
        <button onClick={onReset}
          className="flex items-center justify-center gap-2 text-sm font-medium text-stone-500 hover:text-stone-900 px-6 py-2.5 rounded-xl border border-stone-200 hover:border-stone-300 transition-all">
          Daftar Siswa Lain
        </button>
      </div>
    </div>
  );
}

// ── TAB 2: CEK STATUS ─────────────────────────────────────────────────────────
function CekStatus() {
  const db = useDB();
  const sekolahList = useSekolahList();
  const [noWaInput, setNoWaInput] = useState("");
  const [results, setResults] = useState(null);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);

  function handleCek() {
    if (!noWaInput.trim()) return;
    setLoading(true);
    setTimeout(() => {
      // Cari berdasarkan no_wa yang sudah diformat
      const normalizedInput = noWaInput.replace(/\D/g, "");
      const all = db.getAll("ppdb");
      const found = all.filter(d => d.no_wa.replace(/\D/g, "") === normalizedInput);
      setResults(found);
      setSearched(true);
      setLoading(false);
    }, 800);
  }

  function handleDownloadPDF(data) {
    const namaSekolah = sekolahList.find(s => s.id === data.sekolah_id)?.nama || "-";
    const statusColor = { pending:"#854d0e", approved:"#065f46", rejected:"#991b1b" }[data.status] || "#854d0e";
    const statusBg = { pending:"#fef9c3", approved:"#ecfdf5", rejected:"#fef2f2" }[data.status] || "#fef9c3";
    const statusLabel = { pending:"⏳ Menunggu Verifikasi", approved:"✅ Diterima", rejected:"❌ Tidak Diterima" }[data.status] || "Menunggu";

    const html = `
      <!DOCTYPE html><html><head>
      <meta charset="UTF-8">
      <title>Bukti Pendaftaran — ${data.nama_lengkap}</title>
      <style>
        * { box-sizing:border-box; margin:0; padding:0; }
        body { font-family:'Segoe UI',sans-serif; color:#1c1917; background:#fff; padding:32px; }
        .header { display:flex; align-items:center; gap:12px; border-bottom:2px solid #064e3b; padding-bottom:16px; margin-bottom:24px; }
        .logo { width:36px; height:36px; background:#064e3b; border-radius:8px; display:flex; align-items:center; justify-content:center; }
        .org h1 { font-size:16px; font-weight:700; color:#064e3b; }
        .org p { font-size:11px; color:#78716c; }
        h2 { font-size:18px; font-weight:700; margin-bottom:4px; }
        .sub { font-size:12px; color:#78716c; margin-bottom:24px; }
        .section { margin-bottom:20px; }
        .section-title { font-size:10px; font-weight:700; letter-spacing:.1em; text-transform:uppercase; color:#a8a29e; border-bottom:1px solid #f5f5f4; padding-bottom:8px; margin-bottom:12px; }
        .grid { display:grid; grid-template-columns:1fr 1fr; gap:12px 32px; }
        .field label { font-size:10px; color:#a8a29e; display:block; margin-bottom:2px; }
        .field p { font-size:13px; font-weight:600; }
        .status-box { display:inline-block; padding:8px 16px; border-radius:8px; font-size:12px; font-weight:700; margin-top:8px; color:${statusColor}; background:${statusBg}; }
        .footer { margin-top:32px; border-top:1px solid #f5f5f4; padding-top:16px; font-size:10px; color:#a8a29e; display:flex; justify-content:space-between; }
      </style></head><body>
      <div class="header">
        <div class="logo"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.2"><path d="M12 3L2 9l10 6 10-6-10-6z"/><path d="M2 17l10 6 10-6"/></svg></div>
        <div class="org"><h1>Yayasan LPIH Malinau</h1><p>Kabupaten Malinau, Kalimantan Utara</p></div>
      </div>
      <h2>Bukti Pendaftaran PPDB 2026/2027</h2>
      <p class="sub">Dicetak: ${new Date().toLocaleString("id-ID")}</p>
      <div class="section">
        <div class="section-title">Data Calon Siswa</div>
        <div class="grid">
          <div class="field"><label>Nama</label><p>${data.nama_lengkap}</p></div>
          <div class="field"><label>Jenis Kelamin</label><p>${data.jenis_kelamin}</p></div>
          <div class="field"><label>Tempat, Tgl Lahir</label><p>${data.kota_lahir}, ${formatTanggal(data.tgl_lahir)}</p></div>
          <div class="field"><label>Alamat</label><p>${data.alamat}</p></div>
        </div>
      </div>
      <div class="section">
        <div class="section-title">Data Orang Tua</div>
        <div class="grid">
          <div class="field"><label>Ayah</label><p>${data.nama_ayah}</p></div>
          <div class="field"><label>Ibu</label><p>${data.nama_ibu}</p></div>
          <div class="field"><label>WhatsApp</label><p>+${data.no_wa}</p></div>
          <div class="field"><label>Pekerjaan</label><p>${data.pekerjaan_ortu}</p></div>
        </div>
      </div>
      <div class="section">
        <div class="section-title">Pilihan Sekolah</div>
        <div class="grid">
          <div class="field"><label>Jenjang</label><p>${data.jenjang}</p></div>
          <div class="field"><label>Unit Sekolah</label><p>${namaSekolah}</p></div>
        </div>
      </div>
      <div class="status-box">${statusLabel}</div>
      <div class="footer"><span>ID: ${data.id}</span><span>Terdaftar: ${formatTanggal(data.created_at)}</span></div>
      </body></html>
    `;
    const win = window.open("", "_blank");
    win.document.write(html);
    win.document.close();
    setTimeout(() => win.print(), 600);
  }

  const statusConfig = {
    pending:  { label: "Menunggu Verifikasi", bg: "bg-amber-50", text: "text-amber-700", border: "border-amber-200", icon: "⏳" },
    approved: { label: "Diterima",            bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-200", icon: "✅" },
    rejected: { label: "Tidak Diterima",      bg: "bg-rose-50", text: "text-rose-700", border: "border-rose-200", icon: "❌" },
  };

  return (
    <div>
      <div className="mb-8">
        <h3 className="font-serif text-xl font-bold text-stone-900 mb-1">Cek Status Pendaftaran</h3>
        <p className="text-sm text-stone-400 leading-relaxed">
          Masukkan nomor WhatsApp yang didaftarkan saat mengisi formulir untuk melihat status pendaftaran.
        </p>
      </div>

      <div className="flex gap-3 mb-8">
        <div className="flex items-center gap-1.5 px-3 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-sm text-stone-500 whitespace-nowrap flex-shrink-0">
          <span>🇮🇩</span> +62
        </div>
        <input
          type="tel"
          value={noWaInput}
          onChange={e => setNoWaInput(e.target.value)}
          onKeyDown={e => e.key === "Enter" && handleCek()}
          placeholder="8xx-xxxx-xxxx"
          className="flex-1 px-4 py-2.5 text-sm bg-white border border-stone-200 rounded-xl text-stone-900 placeholder:text-stone-300 outline-none focus:ring-2 focus:ring-emerald-200 focus:border-emerald-400 hover:border-stone-300 transition-all"
        />
        <button onClick={handleCek} disabled={loading || !noWaInput.trim()}
          className="px-5 py-2.5 bg-emerald-900 text-white text-sm font-semibold rounded-xl hover:bg-emerald-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2 flex-shrink-0">
          {loading
            ? <><svg className="animate-spin" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" opacity=".25"/><path d="M21 12a9 9 0 00-9-9"/></svg> Mencari…</>
            : <>Cek Status</>
          }
        </button>
      </div>

      {searched && (
        results && results.length > 0 ? (
          <div className="flex flex-col gap-4">
            <p className="text-xs font-bold tracking-widest uppercase text-stone-400">
              Ditemukan {results.length} pendaftaran
            </p>
            {results.map(d => {
              const sc = statusConfig[d.status] || statusConfig.pending;
              const namaSekolah = sekolahList.find(s => s.id === d.sekolah_id)?.nama || "-";
              return (
                <div key={d.id} className="bg-white border border-stone-100 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between px-5 py-4 border-b border-stone-50">
                    <div>
                      <p className="font-semibold text-stone-900 text-sm">{d.nama_lengkap}</p>
                      <p className="text-xs text-stone-400 mt-0.5">{d.jenjang} — {namaSekolah}</p>
                    </div>
                    <span className={`text-xs font-semibold px-3 py-1.5 rounded-full border ${sc.bg} ${sc.text} ${sc.border}`}>
                      {sc.icon} {sc.label}
                    </span>
                  </div>
                  <div className="px-5 py-4 grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-3">
                    {[
                      ["Tempat Lahir", d.kota_lahir],
                      ["Tanggal Lahir", formatTanggal(d.tgl_lahir)],
                      ["Nama Ayah", d.nama_ayah],
                      ["Nama Ibu", d.nama_ibu],
                      ["Pekerjaan Ortu", d.pekerjaan_ortu],
                      ["Terdaftar", formatTanggal(d.created_at)],
                    ].map(([k, v]) => (
                      <div key={k}>
                        <p className="text-xs text-stone-400 mb-0.5">{k}</p>
                        <p className="text-xs font-medium text-stone-800">{v || "-"}</p>
                      </div>
                    ))}
                  </div>
                  <div className="px-5 py-3 bg-stone-50 border-t border-stone-100 flex items-center justify-between">
                    <span className="text-xs text-stone-400 font-mono">{d.id}</span>
                    <button onClick={() => handleDownloadPDF(d)}
                      className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-900 transition-colors">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>
                      Unduh Bukti PDF
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-12 bg-stone-50 rounded-2xl border border-stone-100">
            <div className="w-12 h-12 rounded-full bg-stone-100 flex items-center justify-center mx-auto mb-4">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#a8a29e" strokeWidth="1.5"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
            </div>
            <p className="text-sm font-medium text-stone-500 mb-1">Pendaftaran tidak ditemukan</p>
            <p className="text-xs text-stone-400 max-w-xs mx-auto leading-relaxed">
              Nomor WhatsApp yang Anda masukkan tidak terdaftar dalam sistem. Pastikan nomor yang digunakan sama dengan saat pendaftaran.
            </p>
          </div>
        )
      )}

      {!searched && (
        <div className="bg-stone-50 rounded-2xl border border-stone-100 p-6">
          <p className="text-xs font-bold tracking-widest uppercase text-stone-400 mb-4">Informasi</p>
          <ul className="space-y-3">
            {[
              ["Nomor WA", "Gunakan nomor yang sama persis dengan yang didaftarkan"],
              ["Proses Verifikasi", "Tim kami membutuhkan 1–3 hari kerja untuk memverifikasi data"],
              ["Notifikasi", "Konfirmasi resmi akan dikirim langsung via WhatsApp"],
              ["Bantuan", "Hubungi admin yayasan jika data tidak ditemukan setelah 3 hari"],
            ].map(([k, v]) => (
              <li key={k} className="flex gap-3 items-start">
                <div className="w-1 h-1 rounded-full bg-emerald-400 mt-2 flex-shrink-0" />
                <div>
                  <span className="text-xs font-semibold text-stone-600">{k} — </span>
                  <span className="text-xs text-stone-400">{v}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

// ── PPDB Closed Banner ────────────────────────────────────────────────────────
function PPDBClosed() {
  return (
    <div className="text-center py-16">
      <div className="w-16 h-16 rounded-full bg-stone-100 flex items-center justify-center mx-auto mb-5">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#a8a29e" strokeWidth="1.5">
          <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
        </svg>
      </div>
      <h3 className="font-serif text-xl font-bold text-stone-700 mb-2">Pendaftaran Belum Dibuka</h3>
      <p className="text-sm text-stone-400 max-w-sm mx-auto leading-relaxed">
        Penerimaan Peserta Didik Baru saat ini belum dibuka. Silakan pantau pengumuman resmi dari yayasan atau hubungi admin untuk informasi lebih lanjut.
      </p>
    </div>
  );
}

// ── MAIN PAGE ─────────────────────────────────────────────────────────────────
export default function PPDBPage() {
  const db = useDB();
  const [tab, setTab] = useState("daftar");

  // Baca settings.spmb_aktif dari useDB
  const settings = db.getSettings();
  const spmbAktif = settings.spmb_aktif === true || settings.spmb_aktif === "true";

  return (
    <div className="min-h-screen bg-white font-sans antialiased">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Lora:wght@400;600;700&family=DM+Sans:wght@400;500;600&display=swap');
        .font-sans { font-family:'DM Sans',sans-serif; }
        .font-serif { font-family:'Lora',serif; }
      `}</style>

      <Navbar activePage="ppdb" />

      {/* ── PAGE HEADER ── */}
      <div className="relative bg-stone-950 overflow-hidden">
        <div className="absolute inset-0"
          style={{ backgroundImage: "radial-gradient(ellipse at 70% 50%, rgba(16,185,129,0.08) 0%, transparent 60%), radial-gradient(ellipse at 10% 80%, rgba(251,191,36,0.05) 0%, transparent 50%)" }} />
        <div className="relative max-w-6xl mx-auto px-6 py-14 md:py-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <span className="inline-block text-xs font-semibold tracking-widest uppercase text-emerald-400 border border-emerald-800 px-3 py-1 rounded-full mb-5">
                PPDB 2026 / 2027
              </span>
              <h1 className="font-serif text-3xl md:text-4xl font-bold text-white leading-snug mb-3">
                Penerimaan Peserta<br />Didik Baru
              </h1>
              <p className="text-stone-400 text-sm leading-relaxed max-w-md">
                Pendaftaran dibuka mulai <span className="text-stone-200 font-medium">1 April</span> hingga <span className="text-stone-200 font-medium">30 Juni 2026</span> untuk semua jenjang — TK, SD, SMP, dan SMA.
              </p>
            </div>
            <div className="flex gap-0 items-stretch flex-shrink-0">
              {[
                { n:"01", label:"Isi Formulir", sub:"Online" },
                { n:"02", label:"Verifikasi", sub:"via WhatsApp" },
                { n:"03", label:"Daftar Ulang", sub:"Resmi diterima" },
              ].map((s, i) => (
                <div key={s.n} className="flex items-center">
                  <div className="text-center px-4 py-3">
                    <div className="text-xs font-bold text-emerald-500 mb-1">{s.n}</div>
                    <div className="text-xs font-semibold text-white leading-tight">{s.label}</div>
                    <div className="text-xs text-stone-500 mt-0.5">{s.sub}</div>
                  </div>
                  {i < 2 && <div className="w-px h-8 bg-stone-800 mx-1 self-center" />}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── MAIN CONTENT ── */}
      <div className="max-w-6xl mx-auto px-6 py-12 md:py-16">
        <div className="grid md:grid-cols-[1fr_340px] gap-10 md:gap-16 items-start">

          {/* LEFT: Form Area */}
          <div>
            {spmbAktif ? (
              <>
                {/* Tabs */}
                <div className="flex gap-1 p-1 bg-stone-100 rounded-2xl mb-8 w-fit">
                  {[
                    { id: "daftar", label: "Formulir Pendaftaran" },
                    { id: "status", label: "Cek Status" },
                  ].map(t => (
                    <button key={t.id} onClick={() => setTab(t.id)}
                      className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
                        tab === t.id
                          ? "bg-white text-stone-900 shadow-sm"
                          : "text-stone-400 hover:text-stone-600"
                      }`}>
                      {t.label}
                    </button>
                  ))}
                </div>

                {tab === "daftar" ? <FormPendaftaran /> : <CekStatus />}
              </>
            ) : (
              <>
                {/* Tetap tampilkan tab Cek Status meski PPDB tutup */}
                <div className="flex gap-1 p-1 bg-stone-100 rounded-2xl mb-8 w-fit">
                  {[
                    { id: "daftar", label: "Formulir Pendaftaran" },
                    { id: "status", label: "Cek Status" },
                  ].map(t => (
                    <button key={t.id} onClick={() => setTab(t.id)}
                      className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
                        tab === t.id
                          ? "bg-white text-stone-900 shadow-sm"
                          : "text-stone-400 hover:text-stone-600"
                      }`}>
                      {t.label}
                    </button>
                  ))}
                </div>

                {tab === "daftar" ? <PPDBClosed /> : <CekStatus />}
              </>
            )}
          </div>

          {/* RIGHT: Sidebar */}
          <aside className="space-y-6 md:sticky md:top-24">
            {/* Status PPDB Badge */}
            <div className={`rounded-xl px-4 py-3 flex items-center gap-3 border ${
              spmbAktif
                ? "bg-emerald-50 border-emerald-200"
                : "bg-stone-50 border-stone-200"
            }`}>
              <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${spmbAktif ? "bg-emerald-500 animate-pulse" : "bg-stone-300"}`} />
              <p className={`text-sm font-semibold ${spmbAktif ? "text-emerald-800" : "text-stone-500"}`}>
                {spmbAktif ? "Pendaftaran Sedang Dibuka" : "Pendaftaran Ditutup"}
              </p>
            </div>

            {/* Info Box */}
            <div className="bg-emerald-950 rounded-2xl p-6">
              <p className="text-xs font-bold tracking-widest uppercase text-emerald-500 mb-4">Informasi PPDB</p>
              <ul className="space-y-4">
                {[
                  { icon: "📅", label: "Jadwal Buka", val: "1 April — 30 Juni 2026" },
                  { icon: "📋", label: "Jenjang", val: "TK, SD, SMP, SMA" },
                  { icon: "✅", label: "Pengumuman", val: "Melalui WhatsApp terdaftar" },
                  { icon: "📍", label: "Lokasi", val: "Malinau, Kalimantan Utara" },
                ].map(item => (
                  <li key={item.label} className="flex gap-3">
                    <span className="text-base flex-shrink-0 mt-0.5">{item.icon}</span>
                    <div>
                      <p className="text-xs text-emerald-600 mb-0.5">{item.label}</p>
                      <p className="text-sm text-white font-medium">{item.val}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* Dokumen */}
            <div className="bg-stone-50 rounded-2xl border border-stone-100 p-5">
              <p className="text-xs font-bold tracking-widest uppercase text-stone-400 mb-4">Dokumen Diperlukan</p>
              <ul className="space-y-2.5">
                {[
                  "Akta kelahiran (fotokopi)",
                  "Kartu keluarga (fotokopi)",
                  "Rapor / ijazah jenjang sebelumnya",
                  "Pas foto 3×4 berwarna (2 lembar)",
                  "Surat keterangan domisili (jika perlu)",
                ].map((item, i) => (
                  <li key={i} className="flex gap-2.5 items-start">
                    <div className="w-4 h-4 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="#065f46" strokeWidth="3"><path d="M5 13l4 4L19 7"/></svg>
                    </div>
                    <span className="text-xs text-stone-600 leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Kontak */}
            <div className="rounded-2xl border border-stone-100 p-5">
              <p className="text-xs font-bold tracking-widest uppercase text-stone-400 mb-4">Ada Pertanyaan?</p>
              <p className="text-xs text-stone-500 leading-relaxed mb-4">
                Hubungi admin yayasan untuk informasi lebih lanjut seputar proses pendaftaran.
              </p>
              <a href="https://wa.me/628123456789"
                target="_blank" rel="noreferrer"
                className="flex items-center justify-center gap-2 w-full py-2.5 bg-[#25d366] text-white text-sm font-semibold rounded-xl hover:opacity-90 transition-opacity">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="white">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347zM12 0C5.373 0 0 5.373 0 12c0 2.117.554 4.103 1.523 5.83L.057 23.928a.5.5 0 00.61.612l6.131-1.457A11.945 11.945 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0z"/>
                </svg>
                Hubungi via WhatsApp
              </a>
            </div>
          </aside>
        </div>
      </div>

      <Footer />
    </div>
  );
}
