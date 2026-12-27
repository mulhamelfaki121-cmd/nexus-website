# NEXUS Technology website

Single-file static site: index.html (self-contained, English + Arabic RTL).

Deploy: static site, publish directory: . (repository root).

Security: every page carries a Content-Security-Policy meta tag that runs script
only from this site. Put script in a file under assets/ and load it with
<script src="..."></script>; an inline <script> will not run. The other response
headers (frame protection, referrer policy, permissions policy) are set in the
Render dashboard, on the Headers page of this static site.
