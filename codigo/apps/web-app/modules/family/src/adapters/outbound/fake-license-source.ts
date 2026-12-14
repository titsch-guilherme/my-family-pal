// License list of the tests and of the standalone page, with the same entries as the approved prototype (SobreApp).

import { mergeLicenses, type LicenseEntry, type LicenseSource } from '../../domain/about.ts';

const ISC_LUCIDE =
  'ISC License\n\nCopyright (c) for portions of Lucide are held by Cole Bemis 2013-2022 as part of Feather (MIT). All other copyright (c) for Lucide are held by Lucide Contributors 2022.\n\nPermission to use, copy, modify, and/or distribute this software for any purpose with or without fee is hereby granted, provided that the above copyright notice and this permission notice appear in all copies.\n\nTHE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.';

export const FAKE_LICENSES: ReadonlyArray<LicenseEntry> = [
  { name: 'react', version: '19.3.1', spdx: 'MIT', text: 'MIT License\n\nCopyright (c) Meta Platforms, Inc. and affiliates.' },
  { name: 'DM Sans', version: '4.004', spdx: 'OFL-1.1', text: 'Copyright 2014 The DM Sans Project Authors\n\nSIL Open Font License, Version 1.1' },
  { name: 'Fraunces', version: '1.000', spdx: 'OFL-1.1', text: 'Copyright 2018 The Fraunces Project Authors\n\nSIL Open Font License, Version 1.1' },
  { name: 'Lucide', version: '0.468.0', spdx: 'ISC', text: ISC_LUCIDE },
  { name: '@tanstack/react-query', version: '5.108.6', spdx: 'MIT', text: 'MIT License\n\nCopyright (c) 2021-present Tanner Linsley' },
];

export const createFakeLicenseSource = (entries: ReadonlyArray<LicenseEntry> = FAKE_LICENSES): LicenseSource => ({
  list: async () => mergeLicenses([entries]),
});
