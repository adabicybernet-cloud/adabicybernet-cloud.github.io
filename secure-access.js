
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

  const storageKey = "pending_secure_document";

  if (!form || !message || !downloadButton) return;

  downloadButton.hidden = true;

  function showMessage(text) {
    message.textContent = text;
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

    if (!data || !data.success || !data.download_url) {
      throw new Error(
        data?.error || "No approved request found for this document."
      );
    }

    return true;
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
        "Verification email sent. Open the email and click its sign-in link. Return to this website afterwards."
      );

    } catch (error) {
      console.error("Authentication error:", error);
      showMessage(error.message || "Unable to send verification email.");
    }
  });

  async function checkSession() {
    downloadButton.hidden = true;

    try {
      const { data, error } = await client.auth.getSession();

      if (error) throw error;

      const documentRequested = localStorage.getItem(storageKey);

      if (!data.session || !documentRequested) {
        return;
      }

      showMessage("Checking your document approval...");

      await checkApproval(documentRequested);

      downloadButton.hidden = false;
      showMessage(
        "Your email is verified and your document access is approved."
      );

    } catch (error) {
      console.error("Approval check:", error);
      downloadButton.hidden = true;
      showMessage(
        "No approved access was found for this document. Please contact the administrator if you believe this is incorrect."
      );
    }
  }

  downloadButton.addEventListener("click", async () => {
    try {
      downloadButton.disabled = true;
      downloadButton.hidden = true;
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

      if (!data || !data.success || !data.download_url) {
        throw new Error(
          data?.error || "Download link unavailable."
        );
      }

      window.location.assign(data.download_url);

    } catch (error) {
      console.error("Secure download error:", error);
      showMessage(
        error.message || "Unable to access this document. Please try again."
      );
      downloadButton.hidden = true;

    } finally {
      downloadButton.disabled = false;
    }
  });

  checkSession();
})();
