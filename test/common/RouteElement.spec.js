/*
 * This Source Code Form is subject to the terms of the Mozilla Public License,
 * v. 2.0. If a copy of the MPL was not distributed with this file, You can
 * obtain one at https://www.bahmni.org/license/mplv2hd.
 *
 * Copyright (C) OpenMRS Inc. OpenMRS is a registered trademark and the OpenMRS
 * graphic logo is a trademark of OpenMRS Inc.
 */

import React from 'react';
import { mount } from 'enzyme';
import chaiEnzyme from 'chai-enzyme';
import chai, { expect } from 'chai';
import { MemoryRouter, Route, Routes, useNavigationType } from 'react-router-dom';
import RouteElement from 'common/RouteElement.jsx';

chai.use(chaiEnzyme());

describe('RouteElement', () => {
  const Target = () => <div className="target" data-nav={useNavigationType()}></div>;
  const route = { component: Target, path: '/form-builder/:formUuid', title: 'Form Details' };
  const otherRoute = { component: Target, path: '/form-builder', title: 'Form Builder' };
  const routes = [otherRoute, route];

  const mountAt = (url) => mount(
    <MemoryRouter initialEntries={[url]}>
      <Routes>
        {routes.map((r) => <Route
          element={<RouteElement route={r} routes={routes} />}
          key={r.path}
          path={r.path}
        />)}
      </Routes>
    </MemoryRouter>
  );

  it('should render the route component with the route params in match', () => {
    const wrapper = mountAt('/form-builder/someUuid');

    const target = wrapper.find(Target);
    expect(target).to.have.length(1);
    expect(target.prop('match').params).to.eql({ formUuid: 'someUuid' });
  });

  it('should pass the route pattern as match.path and the URL as match.url', () => {
    const wrapper = mountAt('/form-builder/someUuid');

    const match = wrapper.find(Target).prop('match');
    expect(match.path).to.eql('/form-builder/:formUuid');
    expect(match.url).to.eql('/form-builder/someUuid');
    expect(match.isExact).to.eql(true);
  });

  it('should render the component of the route that matches the URL', () => {
    const wrapper = mountAt('/form-builder');

    const match = wrapper.find(Target).prop('match');
    expect(match.path).to.eql('/form-builder');
    expect(match.params).to.eql({});
  });

  it('should pass routes and a navigate function', () => {
    const wrapper = mountAt('/form-builder/someUuid');

    const target = wrapper.find(Target);
    expect(target.prop('routes')).to.eql(routes);
    expect(target.prop('navigate')).to.be.a('function');
  });

  it('should navigate to the given URL', () => {
    const wrapper = mountAt('/form-builder/someUuid');

    wrapper.find(Target).prop('navigate')('/form-builder/newUuid');
    wrapper.update();

    const target = wrapper.find(Target);
    expect(target.prop('match').params).to.eql({ formUuid: 'newUuid' });
    expect(target.prop('match').url).to.eql('/form-builder/newUuid');
  });

  it('should push a history entry when navigating to a different URL', () => {
    const wrapper = mountAt('/form-builder/someUuid');

    wrapper.find(Target).prop('navigate')('/form-builder/newUuid');
    wrapper.update();

    expect(wrapper.find('.target').prop('data-nav')).to.eql('PUSH');
  });

  it('should replace the history entry when navigating to the current URL', () => {
    const wrapper = mountAt('/form-builder/someUuid');

    wrapper.find(Target).prop('navigate')('/form-builder/someUuid');
    wrapper.update();

    expect(wrapper.find('.target').prop('data-nav')).to.eql('REPLACE');
  });
});
