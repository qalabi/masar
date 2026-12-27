/* طبقة اللغة الفرنسية لمسار — بتترجم النصوص اللي الجافاسكريبت بيرسمها */
(function () {
  'use strict';
  var D = {
"municipalities": "municipalités",
"schools": "écoles",
"Account created, but the email needs confirming first.": "Compte créé, mais l'e-mail doit d'abord être confirmé.",
"Not signed in": "Non connecté",
"Cloud sync": "Synchronisation cloud",
"Sign in again": "Se reconnecter",
"Syncing…": "Synchronisation…",
"Sync problem": "Problème de synchronisation",
"Synced": "Synchronisé",
"Save this workspace to your account": "Enregistrez cet espace de travail dans votre compte",
"Sign in with an email and password and the workspace is saved to your account and opens on any device. Without signing in, Masar keeps working on this device only, as before.": "Connectez-vous avec un e-mail et un mot de passe : l'espace de travail est enregistré dans votre compte et s'ouvre sur tout appareil. Sans connexion, Masar continue de fonctionner sur cet appareil seulement, comme avant.",
"Email": "E-mail",
"Password (6 characters or more)": "Mot de passe (6 caractères ou plus)",
"Sign in": "Se connecter",
"Create account": "Créer un compte",
"Workspace synced": "Espace de travail synchronisé",
"Last sync:": "Dernière synchronisation :",
"just now": "à l'instant",
"Sync now": "Synchroniser maintenant",
"Sign out": "Se déconnecter",
"Enter the email and password": "Saisissez l'e-mail et le mot de passe",
"Signing in…": "Connexion…",
"Wrong email or password": "E-mail ou mot de passe incorrect",
"Enter an email and a password of 6 characters or more": "Saisissez un e-mail et un mot de passe de 6 caractères ou plus",
"Creating the account…": "Création du compte…",
"Done": "Terminé",
"Your data could not be loaded from the server, so saving is paused. What you type stays on this device. Press \"Sync now\" or reload the page.": "Vos données n'ont pas pu être chargées depuis le serveur : l'enregistrement est en pause. Ce que vous saisissez reste sur cet appareil. Appuyez sur « Synchroniser maintenant » ou rechargez la page.",
"contracting": "sous-traitance",
"This account needs its email confirmed first.": "Ce compte doit d'abord confirmer son e-mail.",
"The server refused that change: this section is not in your role.": "Le serveur a refusé ce changement : cette section n'est pas dans votre rôle.",
"Cannot reach the server": "Serveur injoignable",
"Staff account": "Compte du personnel",
"Click to sign out": "Cliquez pour vous déconnecter",
"Sign out of the staff account?": "Se déconnecter du compte du personnel ?",
"Invite code for": "Code d'invitation pour",
"Shown once only. Send it to them; they need it with their email.": "Affiché une seule fois. Envoyez-le : il en a besoin avec son e-mail.",
"Staff sign-in": "Connexion du personnel",
"Your email and the password you were given. Your permissions come from the server, not the browser.": "Votre e-mail et le mot de passe qui vous a été donné. Vos droits viennent du serveur, pas du navigateur.",
"Password": "Mot de passe",
"Invite code": "Code d'invitation",
"Cancel": "Annuler",
"Enter your email and password": "Saisissez votre e-mail et votre mot de passe",
"Enter the invite code the workspace owner sent you": "Saisissez le code d'invitation envoyé par le propriétaire de l'espace",
"That email and code do not match an invitation. Check both with the workspace owner.": "Cet e-mail et ce code ne correspondent à aucune invitation. Vérifiez-les avec le propriétaire de l'espace.",
"Team": "Équipe",
"Staff accounts": "Comptes du personnel",
"Each person gets an account and a role. The server is what refuses a change outside that role.": "Chaque personne reçoit un compte et un rôle. C'est le serveur qui refuse un changement hors de ce rôle.",
"Staff email": "E-mail du membre",
"Role": "Rôle",
"Staff": "Personnel",
"Teacher": "Enseignant",
"Doctor": "Médecin",
"Officer": "Agent",
"Sales": "Ventes",
"Stock keeper": "Magasinier",
"Sections": "Sections",
"Can edit": "Peut modifier",
"Add": "Ajouter",
"Publish workspace to team": "Publier l'espace à l'équipe",
"History & restore": "Historique et restauration",
"Nobody yet.": "Personne pour l'instant.",
"read only": "lecture seule",
"not signed in yet": "pas encore connecté",
"New code": "Nouveau code",
"Could not make a new code": "Impossible de créer un nouveau code",
"Remove": "Retirer",
"Could not read the list": "Impossible de lire la liste",
"Enter an email and pick at least one section": "Saisissez un e-mail et choisissez au moins une section",
"Added. Send them the code and their email; they sign in under Staff sign-in.": "Ajouté. Envoyez-lui le code et son e-mail ; il se connecte via « Connexion du personnel ».",
"Workspace published to the team.": "Espace de travail publié à l'équipe.",
"Change history": "Historique des changements",
"Who changed what and when, recorded by the server and not removable by anyone. Restore puts the section back as it was after that change.": "Qui a changé quoi et quand, enregistré par le serveur et que personne ne peut supprimer. Restaurer remet la section telle qu'elle était après ce changement.",
"No changes recorded yet.": "Aucun changement enregistré pour l'instant.",
"Restore": "Restaurer",
"Restored. Syncing, one moment…": "Restauré. Synchronisation en cours…",
"Could not read the history": "Impossible de lire l'historique",
"general": "général",
"bad": "invalide",
"This browser cannot open Excel files. Save the sheet as CSV and upload that.": "Ce navigateur ne peut pas ouvrir les fichiers Excel. Enregistrez la feuille en CSV et envoyez ce fichier.",
"This is not a valid Excel file.": "Ce n'est pas un fichier Excel valide.",
"Could not read the first sheet.": "Impossible de lire la première feuille.",
"The file is larger than 5 MB.": "Le fichier dépasse 5 Mo.",
"The file must be .xlsx or .csv": "Le fichier doit être .xlsx ou .csv",
"not a number": "pas un nombre",
"unreadable date (use YYYY-MM-DD)": "date illisible (format AAAA-MM-JJ)",
"unreadable time (HH:MM)": "heure illisible (HH:MM)",
"invalid email": "e-mail invalide",
"not one of the choices": "pas l'une des options",
"no record found in": "aucun enregistrement trouvé dans",
"required": "obligatoire",
"Import from Excel —": "Importer depuis Excel —",
"An .xlsx or .csv file with column titles in the first row. New records are added; nothing existing is changed or removed.": "Un fichier .xlsx ou .csv avec les titres de colonnes en première ligne. Les nouveaux enregistrements sont ajoutés ; rien d'existant n'est modifié ni supprimé.",
"Close": "Fermer",
"Reading the file…": "Lecture du fichier…",
"The file has no data rows.": "Le fichier n'a aucune ligne de données.",
"At most": "Au plus",
"rows at a time.": "lignes à la fois.",
"— skip —": "— ignorer —",
"Match each field to a column in your file:": "Associez chaque champ à une colonne de votre fichier :",
"Import": "Importer",
"valid rows": "lignes valides",
"rows will be skipped": "lignes seront ignorées",
"Row": "Ligne",
"records": "enregistrements",
"Added": "Ajoutés",
"· skipped": "· ignorées",
"Import Excel": "Importer Excel",
"That email already has an account. Try signing in.": "Cet e-mail a déjà un compte. Essayez de vous connecter."
};
  var SKIP = { SCRIPT:1, STYLE:1, NOSCRIPT:1, TEMPLATE:1, TEXTAREA:1, CODE:1, PRE:1 };
  function norm(s) { return s.replace(/\s+/g, ' ').trim(); }
  function tr(node) {
    var t = node.nodeValue;
    if (!t) return;
    var k = norm(t), v = D[k];
    if (v === undefined) return;
    var lead = /^\s*/.exec(t)[0], trail = /\s*$/.exec(t)[0];
    node.nodeValue = lead + v + trail;
  }
  function walk() {
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, { acceptNode: function (n) {
      var p = n.parentNode;
      if (!p || SKIP[p.nodeName]) return NodeFilter.FILTER_REJECT;
      return /[A-Za-z]/.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
    } });
    var n, list = [];
    while ((n = w.nextNode())) list.push(n);
    list.forEach(tr);
    var els = document.querySelectorAll('[placeholder],[aria-label],[title],[alt]');
    for (var i = 0; i < els.length; i++) {
      ['placeholder','aria-label','title','alt'].forEach(function (a) {
        var v = els[i].getAttribute(a);
        if (!v) return;
        var k2 = norm(v), t2 = D[k2];
        if (t2 !== undefined) els[i].setAttribute(a, t2);
      });
    }
  }
  function start() {
    walk();
    new MutationObserver(function () { walk(); }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
