/*
 * This Source Code Form is subject to the terms of the Mozilla Public License,
 * v. 2.0. If a copy of the MPL was not distributed with this file, You can
 * obtain one at https://www.bahmni.org/license/mplv2hd.
 *
 * Copyright (C) OpenMRS Inc. OpenMRS is a registered trademark and the OpenMRS
 * graphic logo is a trademark of OpenMRS Inc.
 */

import React from 'react';
import PropTypes from 'prop-types';
import { useLocation, useNavigate, useParams } from 'react-router-dom';

// Adapts react-router v6 to the class containers, which still expect a v4-shaped `match` prop.
// `match.path` is the route pattern (not the URL), because FormBuilderBreadcrumbs compares it
// with `route.path` and `route.siblingPath`. `navigate` replaces `context.router.history.push`.
const RouteElement = (props) => {
  const { route, routes } = props;
  const params = useParams();
  const routerNavigate = useNavigate();
  const location = useLocation();
  const match = { params, path: route.path, url: location.pathname, isExact: true };
  // v4's history.push ignored a push to the current path (e.g. saving a draft navigates to its
  // own URL); v6 would add a duplicate history entry, so replace instead to keep Back working.
  // v4 compared the full path, so the query string and hash count as part of the "same" path.
  const currentPath = location.pathname + location.search + location.hash;
  const navigate = (to) => routerNavigate(to, { replace: to === currentPath });
  return React.createElement(route.component, { match, navigate, routes });
};

RouteElement.propTypes = {
  route: PropTypes.shape({
    component: PropTypes.oneOfType([PropTypes.func, PropTypes.object]).isRequired,
    path: PropTypes.string.isRequired,
  }).isRequired,
  routes: PropTypes.arrayOf(PropTypes.object).isRequired,
};

export default RouteElement;
