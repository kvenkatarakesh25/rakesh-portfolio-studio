import { describe, it, expect } from 'vitest'
import { exportSiteToHTML } from '../src/lib/export-html'
import type { SiteConfig } from '../src/blocks/types'

const baseConfig: SiteConfig = {
  name: 'Test Site',
  blocks: [
    {
      id: 'hero-1',
      type: 'hero',
      variant: 'centered',
      props: {
        headline: 'Hello',
        subheadline: 'World',
        primaryCta: 'Start',
      },
    },
  ],
}

describe('exportSiteToHTML', () => {
  it('includes SEO metadata and language settings', () => {
    const html = exportSiteToHTML(baseConfig, {
      settings: {
        siteName: 'OpenPage',
        seoTitle: 'OpenPage Builder',
        seoDescription: 'Build <fast> websites safely',
        ogImageUrl: 'https://cdn.example.com/og.png',
        faviconUrl: 'https://cdn.example.com/favicon.ico',
        language: 'German',
      },
    })

    expect(html).toMatch(/<html lang="de">/)
    expect(html).toMatch(/<title>OpenPage Builder<\/title>/)
    expect(html).toMatch(/name="description" content="Build &lt;fast&gt; websites safely"/)
    expect(html).toMatch(/property="og:image" content="https:\/\/cdn\.example\.com\/og\.png"/)
    expect(html).toMatch(/rel="icon" href="https:\/\/cdn\.example\.com\/favicon\.ico"/)
  })

  it('injects analytics snippets when keys are provided', () => {
    const html = exportSiteToHTML(baseConfig, {
      settings: {
        gaId: 'G-ABC123XYZ',
        posthogKey: 'phc_test_key',
      },
    })

    expect(html).toMatch(/googletagmanager\.com\/gtag\/js\?id=G-ABC123XYZ/)
    expect(html).toMatch(/gtag\('config', "G-ABC123XYZ"\);/)
    expect(html).toMatch(/posthog\.init\("phc_test_key"/)
  })

  it('exports image blocks and markdown content blocks', () => {
    const html = exportSiteToHTML({
      name: 'Portfolio',
      blocks: [
        {
          id: 'profile-image',
          type: 'image',
          variant: 'default',
          props: { src: 'https://images.example.com/profile.jpg', alt: 'Profile photo' },
        },
        {
          id: 'about',
          type: 'content',
          variant: 'prose',
          props: {
            title: 'About Me',
            body: '## Background\\nI am **Rakesh**.\\n- ECT student\\n- Learning ML',
          },
        },
      ],
    })

    expect(html).toContain('https://images.example.com/profile.jpg')
    expect(html).toContain('alt="Profile photo"')
    expect(html).toContain('<h2 class="text-xl font-semibold mb-3 mt-5">Background</h2>')
    expect(html).toContain('<strong class="font-semibold text-text-0">Rakesh</strong>')
    expect(html).toContain('<li>ECT student</li>')
  })

  it('escapes HTML inside markdown content', () => {
    const html = exportSiteToHTML({
      name: 'Safe content',
      blocks: [{
        id: 'about',
        type: 'content',
        variant: 'prose',
        props: { body: '<script>alert(1)</script>' },
      }],
    })

    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;')
    expect(html).not.toContain('<script>alert(1)</script>')
  })

  it('omits optional metadata when settings are absent', () => {
    const html = exportSiteToHTML(baseConfig)
    expect(html).not.toMatch(/name="description"/)
    expect(html).not.toMatch(/property="og:image"/)
    expect(html).not.toMatch(/googletagmanager/)
    expect(html).not.toMatch(/posthog\.init/)
  })
})
