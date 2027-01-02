
(() => {
  const SUPABASE_URL = "https://grhulfqbtlcjrtamlqbi.supabase.co";

  // Replace this placeholder with your existing publishable key.
  const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_i4RReDQnK_ZDQ8KEStjabA_wQNypJtn";

  const client = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
  );

  const form = document.getElementById("secure-access-form");
  const message = document.getElementById("secure-access-message");
  const downloadButton = document.getElementById("secure-download-button");

  const storageKey = "pending_secure_document";

  if (!form || !message || !downloadButton) return;

  function showMessage(text) {
    message.textContent = text;
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("secure-email").value.trim();
    const documentRequested =
      document.getElementById("secure-document").value;

    try {
      downloadButton.hidden = true;
      showMessage("Sending verification email...");

      localStorage.setItem(storageKey, documentRequested);

      const { error } = await client.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: "https://adabicybernet-cloud.github.io/"
        }
      });

      if (error) throw error;

      showMessage(
        "Verification email sent. Open the email and click its verification link. Return to this website afterwards."
      );

    } catch (error) {
      console.error("Authentication error:", error);
      showMessage(error.message || "Unable to send verification email.");
    }
  });

  async function checkSession() {
    const { data, error } = await client.auth.getSession();

    if (error) {
      showMessage("Unable to check your sign-in status.");
      return;
    }

    const documentRequested = localStorage.getItem(storageKey);

    if (data.session && documentRequested) {
      downloadButton.hidden = false;
      showMessage(
        "You are signed in. Your document request will be checked when you download."
      );
    }
  }

  downloadButton.addEventListener("click", async () => {
    try {
      downloadButton.disabled = true;
      showMessage("Checking your approval...");

      const documentRequested = localStorage.getItem(storageKey);

      if (!documentRequested) {
        throw new Error("Please request a verification link first.");
      }

      const { data, error } = await client.functions.invoke(
        "secure-document-download",
        {
          body: {
            document_requested: documentRequested
          }
        }
      );

      if (error) throw error;
      if (!data || !data.download_url) {
        throw new Error(data?.error || "Download link unavailable.");
      }

      window.location.assign(data.download_url);

    } catch (error) {
      console.error("Secure download error:", error);
      showMessage(
        error.message || "Unable to access this document. Please try again."
      );
    } finally {
      downloadButton.disabled = false;
    }
  });

  checkSession();
})();

