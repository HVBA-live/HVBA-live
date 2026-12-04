import { useNavigate } from "react-router";
import { useAuth } from "react-oidc-context";
import { ArrowLeft } from "lucide-react";
import ProfileUserInfo from "../components/profile/ProfileUserInfo";
import ProfileNotification from "../components/profile/ProfileNotification";
import ProfileActions from "../components/profile/ProfileActions";
import { getMainRole, homePathPerRole } from "../auth/roles";

const Profile = () => {
  const navigate = useNavigate();
  const auth = useAuth();

  const firstName = auth.user?.profile.given_name ?? "";
  const lastName = auth.user?.profile.family_name ?? "";
  const email = auth.user?.profile.email ?? "";
  const phoneNumber = auth.user?.profile.phone_number ?? "";
  const role = getMainRole(auth.user);
  const portalPath = role ? homePathPerRole[role] : "/";

  const startKeycloakAction = (action: string) => {
    auth.signinRedirect({
      redirect_uri: `${window.location.origin}/profile`,
      extraQueryParams: { kc_action: action },
    });
  };

  return (
    <div className="max-w-lg mx-auto px-4 space-y-6">
      <h1 className="text-xl sm:text-2xl font-bold text-center">Profiel</h1>

      <div className="space-y-6">
        <ProfileUserInfo
          firstName={firstName}
          lastName={lastName}
          email={email}
          role={role}
        />

        {role === "gebruiker" && (
          <ProfileNotification phoneNumber={phoneNumber} />
        )}

        <ProfileActions
          onEditProfile={() => startKeycloakAction("UPDATE_PROFILE")}
          onChangePassword={() => startKeycloakAction("UPDATE_PASSWORD")}
          onDelete={async () => {
            await auth.removeUser();
            startKeycloakAction("delete_account");
          }}
        />

        <div className="pt-6 border-t border-border">
          <button
            type="button"
            onClick={() => navigate(portalPath)}
            className="flex w-full h-10 items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-medium text-white bg-linear-to-r from-primary to-primary-glow hover:shadow-judicial transition-all duration-300 cursor-pointer"
          >
            <ArrowLeft size={16} />
            Terug naar portaal
          </button>
        </div>
      </div>
    </div>
  );
};

export default Profile;