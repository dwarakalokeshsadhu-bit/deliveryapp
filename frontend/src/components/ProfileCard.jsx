import { Camera } from "lucide-react";
import toast from "react-hot-toast";
import api from "../services/api";
import { API_URL } from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function ProfileCard() {
  const { user, setUser } = useAuth();

  const upload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const form = new FormData();
    form.append("avatar", file);
    const { data } = await api.put("/auth/profile", form);
    setUser((prev) => ({ ...prev, ...data.user }));
    localStorage.setItem("smartDeliveryUser", JSON.stringify({ ...user, ...data.user }));
    toast.success("Profile picture updated");
  };

  const avatar = user.avatarUrl?.startsWith("/uploads") ? API_URL.replace("/api", user.avatarUrl) : user.avatarUrl;

  return (
    <div className="rounded-2xl bg-sage p-4 text-ink dark:bg-white/10 dark:text-white">
      <div className="flex items-center gap-3">
        <div className="relative">
          <img src={avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=69dc58&color=11563a`} alt={user.name} className="h-14 w-14 rounded-2xl object-cover" />
          <label className="absolute -bottom-2 -right-2 grid h-8 w-8 cursor-pointer place-items-center rounded-full bg-jungle text-white shadow-soft">
            <Camera size={14} />
            <input type="file" accept="image/*" onChange={upload} className="hidden" />
          </label>
        </div>
        <div>
          <p className="font-black">{user.name}</p>
          <p className="text-xs uppercase tracking-wide text-jungle dark:text-mint">{user.role}</p>
        </div>
      </div>
    </div>
  );
}
