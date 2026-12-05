import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { AppComponent } from './app.component';

describe('Shell único da aplicação', () => {
  it('monta apenas o outlet e deixa o chrome sob responsabilidade do layout', () => {
    TestBed.configureTestingModule({ declarations: [AppComponent], imports: [RouterTestingModule] });
    const fixture = TestBed.createComponent(AppComponent); fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
    expect(fixture.nativeElement.children.length).toBe(1);
    expect(fixture.nativeElement.querySelector('router-outlet')).toBeTruthy();
    for (const selector of ['app-navbar', 'app-home', 'app-footer', 'app-api-kabum', '.experimental-entry']) {
      expect(fixture.nativeElement.querySelector(selector)).toBeNull();
    }
    fixture.destroy();
  });
});
