import React, { useEffect, useRef } from 'react';

function ContactUs() {
  const vismeRef = useRef(null);

  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://static-bundles.visme.co/forms/vismeforms-embed.js';
    script.async = true;
  }, []);

  return (
    <div className="w-full p-10 bg-gray-50 id='contact-us">
      <div
        className="visme_d"
        ref={vismeRef}
        data-title="Monthly Newsletter Subscription"
        data-url="x404ergw-monthly-newsletter-subscription"
        data-domain="forms"
        data-full-page="false"
        style={{ width: '600px', height: '700px' }}
        data-min-height="500px"
        data-form-id="86795"
      ></div>
    </div>
  );
}

export { ContactUs };
