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
import { mount } from 'enzyme';
import chaiEnzyme from 'chai-enzyme';
import chai, { expect } from 'chai';
import { MemoryRouter, Route, Routes, useNavigationType } from 'react-router-dom';
import RouteElement from 'common/RouteElement.jsx';
import FormBuilderBreadcrumbs from 'form-builder/components/FormBuilderBreadcrumbs.jsx';

chai.use(chaiEnzyme());

describe('RouteElement', () => {
  const Target = () => <div className="target" data-nav={useNavigationType()}></div>;
  const Page = (props) => <FormBuilderBreadcrumbs match={props.match} routes={props.routes} />;
  Page.propTypes = { match: PropTypes.object, routes: PropTypes.array };
  const route = {
    component: Target,
    path: '/form-builder/:formUuid',
    title: 'Form Details',
    siblingPath: ['/form-builder/:formUuid/translate'],
  };
  const otherRoute = { component: Target, path: '/form-builder', title: 'Form Builder' };
  const translateRoute = {
    component: Page,
    path: '/form-builder/:formUuid/translate',
    title: 'Form Translation',
    siblingPath: ['/form-builder/:formUuid'],
  };
  const routes = [otherRoute, route, translateRoute];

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

  it('should replace the history entry for the current URL with a query and hash', () => {
    const wrapper = mountAt('/form-builder/someUuid?tab=1#section');

    wrapper.find(Target).prop('navigate')('/form-builder/someUuid?tab=1#section');
    wrapper.update();

    expect(wrapper.find('.target').prop('data-nav')).to.eql('REPLACE');
  });

  it('should push a history entry when only the query differs from the current URL', () => {
    const wrapper = mountAt('/form-builder/someUuid');

    wrapper.find(Target).prop('navigate')('/form-builder/someUuid?tab=1');
    wrapper.update();

    expect(wrapper.find('.target').prop('data-nav')).to.eql('PUSH');
  });

  it('should keep match.path as the route pattern after navigating to a sibling route', () => {
    const wrapper = mountAt('/form-builder/someUuid');

    wrapper.find(Target).prop('navigate')('/form-builder/someUuid/translate');
    wrapper.update();

    const match = wrapper.find(Page).prop('match');
    expect(match.path).to.eql('/form-builder/:formUuid/translate');
    expect(match.params).to.eql({ formUuid: 'someUuid' });
  });

  it('should let the breadcrumbs skip sibling routes using the provided match.path', () => {
    const wrapper = mountAt('/form-builder/someUuid/translate');

    const crumbs = wrapper.find('.breadcrumbs');
    expect(crumbs.find('a')).to.have.length(1);
    expect(crumbs.find('a').text()).to.eql('Form Builder');
    expect(crumbs.find('span').last().text()).to.eql('Form Translation');
  });
});
