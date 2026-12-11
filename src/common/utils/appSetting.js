/*
 * This Source Code Form is subject to the terms of the Mozilla Public License,
 * v. 2.0. If a copy of the MPL was not distributed with this file, You can
 * obtain one at https://www.bahmni.org/license/mplv2hd.
 *
 * Copyright (C) OpenMRS Inc. OpenMRS is a registered trademark and the OpenMRS
 * graphic logo is a trademark of OpenMRS Inc.
 */

import { httpInterceptor } from 'common/utils/httpInterceptor';
import { formBuilderConstants } from 'form-builder/constants';

/**
 * Reads a curated global property from the module-scoped settings API
 * (GET /bahmni/app/setting?module=<module>) instead of the deprecated SQL
 * global-property endpoint.
 *
 * The endpoint returns an array of {property, value} entries, so the requested
 * property is looked up in that array. Resolves with the raw value, or
 * undefined when the module does not declare the property.
 */
export const getAppSettingValue = (property, module) =>
  httpInterceptor
    .get(`${formBuilderConstants.appSettingsUrl}?module=${module}`)
    .then((settings) => {
      const match = (settings || []).find((setting) => setting.property === property);
      return match ? match.value : undefined;
    });
