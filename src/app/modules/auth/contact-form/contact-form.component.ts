import { Component, Input, OnInit } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { CommonLookupService } from 'src/app/_rms/services/entities/common-lookup/common-lookup.service';

@Component({
  selector: 'app-contact-form',
  templateUrl: './contact-form.component.html',
  styleUrls: ['./contact-form.component.scss']
})
export class ContactFormComponent implements OnInit {
  @Input() reason: any;
  contactForm: UntypedFormGroup;
  isAccessRequest: boolean = false;
  isSubmitted: boolean = false;
  submittedSuccessfully: boolean = false;

  constructor(private fb: UntypedFormBuilder,
    private commonLookUpService: CommonLookupService,
    private toastr: ToastrService,
    private router: Router) {
    this.contactForm = this.fb.group({
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      email: ['', Validators.required],
      confirmEmail: ['', Validators.required],
      organisation: '',
      message: ['', Validators.required],
      reason: ['', Validators.required]
    })
  }

  ngOnInit(): void { }

  get g() { return this.contactForm.controls; }

  goToLogin() {
    this.router.navigate(['/']);
  }

  onChange() {
    if (this.contactForm.value?.reason?.toLowerCase() === "access") {
      this.isAccessRequest = true;
    }
  }

  submitContact() {
    this.contactForm.patchValue({ "reason": (this.contactForm.value?.reason?.toLowerCase() === "upload" ? "crDSR Data Upload Request" : "crDSR Incoming Message") });
    this.isSubmitted = true;
    if (this.contactForm.valid) {
      if (this.contactForm.value.email === this.contactForm.value.confirmEmail) {
        const payload = {
          subject: this.contactForm.value.reason,
          firstName: this.contactForm.value.firstName,
          lastName: this.contactForm.value.lastName,
          organisation: this.contactForm.value.organisation,
          sender: this.contactForm.value.email,
          message: this.contactForm.value.message
        }
        this.commonLookUpService.emailAPI(payload).subscribe((res: any) => {
          if (res.status === 200) {
            this.toastr.success('Success! An email has been sent to your mail address.')
            this.submittedSuccessfully = true;
          }
        }, error => {
          this.toastr.error(error.message);
        })
      } else {
        this.toastr.error('Emails entered are not same. Please enter the correct email.')
      }
    }
  }
}
