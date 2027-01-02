
(() => {
  const SUPABASE_URL = "https://grhulfqbtlcjrtamlqbi.supabase.co";

  const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_i4RReDQnK_ZDQ8KEStjabA_wQNypJtn";

  const client = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
  );

  const form = document.getElementById("secure-access-form");
  const message = document.getElementById("secure-access-message");
  const downloadButton = document.getElementById("secure-download-button");

  const documentKey = "pending_secure_document";
  const emailKey = "pending_secure_email";

  if (!form || !message || !downloadButton) return;

  downloadButton.hidden = true;

  let expiryTimer = null;
  let accessExpiresAt = null;

  function showMessage(text) {
    message.textContent = text;
  }

  function stopExpiryTimer() {
    if (expiryTimer !== null) {
      clearInterval(expiryTimer);
      expiryTimer = null;
    }
  }

  function startExpiryTimer(expiryTime) {
    stopExpiryTimer();

    accessExpiresAt = new Date(expiryTime).getTime();

    function updateCountdown() {
      const remaining = accessExpiresAt - Date.now();

      if (remaining <= 0) {
        stopExpiryTimer();
        downloadButton.hidden = true;
        showMessage(
          "Your 10-minute document access period has expired. Please contact the administrator."
        );
        return;
      }

      const seconds = Math.ceil(remaining / 1000);
      const minutes = Math.floor(seconds / 60);
      const remainingSeconds = seconds % 60;

      showMessage(
        `Access approved. Time remaining: ${minutes}:${String(remainingSeconds).padStart(2, "0")}`
      );
    }

    updateCountdown();
    expiryTimer = setInterval(updateCountdown, 1000);
  }

  async function checkApproval(documentRequested) {
    const { data, error } = await client.functions.invoke(
      "secure-document-download",
      {
        body: {
          document_requested: documentRequested
        }
      }
    );

    if (error) throw error;

    if (
      !data ||
      !data.success ||
      !data.download_url ||
      !data.access_expires_at
    ) {
      throw new Error(
        data?.error || "No approved access found."
      );
    }

    return data;
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document
      .getElementById("secure-email")
      .value.trim()
      .toLowerCase();

    const documentRequested =
      document.getElementById("secure-document").value;

    try {
      downloadButton.hidden = true;
      stopExpiryTimer();

      showMessage("Signing out previous session...");

      const { error: signOutError } =
        await client.auth.signOut();

      if (signOutError) throw signOutError;

      localStorage.removeItem(documentKey);
      localStorage.removeItem(emailKey);

      localStorage.setItem(documentKey, documentRequested);
      localStorage.setItem(emailKey, email);

      showMessage("Sending verification email...");

      const { error } = await client.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: "https://adabicybernet-cloud.github.io/"
        }
      });

      if (error) throw error;

      showMessage(
        "Verification email sent. Open the email and click its sign-in link. Return to this website afterwards."
      );

    } catch (error) {
      console.error("Authentication error:", error);
      downloadButton.hidden = true;
      showMessage(
        error.message || "Unable to send verification email."
      );
    }
  });

  async function checkSession() {
    downloadButton.hidden = true;
    stopExpiryTimer();

    try {
      const { data, error } = await client.auth.getSession();

      if (error) throw error;

      const expectedEmail = (
        localStorage.getItem(emailKey) || ""
      ).toLowerCase();

      const documentRequested =
        localStorage.getItem(documentKey);

      if (!data.session || !expectedEmail || !documentRequested) {
        return;
      }

      const actualEmail = (
        data.session.user.email || ""
      ).toLowerCase();

      if (actualEmail !== expectedEmail) {
        await client.auth.signOut();
        showMessage(
          "The signed-in email does not match your request email."
        );
        return;
      }

      showMessage("Checking your document approval...");

      const result = await checkApproval(documentRequested);

      downloadButton.hidden = false;
      startExpiryTimer(result.access_expires_at);

    } catch (error) {
      console.error("Approval check:", error);
      downloadButton.hidden = true;
      showMessage(
        error.message ||
        "No approved access was found for this email and document."
      );
    }
  }

  downloadButton.addEventListener("click", async () => {
    try {
      downloadButton.disabled = true;
      downloadButton.hidden = true;

      const expectedEmail = (
        localStorage.getItem(emailKey) || ""
      ).toLowerCase();

      const { data: sessionData } =
        await client.auth.getSession();

      const actualEmail = (
        sessionData.session?.user?.email || ""
      ).toLowerCase();

      if (!expectedEmail || actualEmail !== expectedEmail) {
        throw new Error(
          "Please sign in using the email address used for your request."
        );
      }

      const documentRequested =
        localStorage.getItem(documentKey);

      if (!documentRequested) {
        throw new Error("Please request access again.");
      }

      showMessage("Checking your approval...");

      const result = await checkApproval(documentRequested);

      startExpiryTimer(result.access_expires_at);

      window.location.assign(result.download_url);

    } catch (error) {
      console.error("Secure download error:", error);
      downloadButton.hidden = true;
      showMessage(
        error.message || "Unable to access this document."
      );

    } finally {
      downloadButton.disabled = false;
    }
  });

  checkSession();
})();
